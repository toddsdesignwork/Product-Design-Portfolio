/* ==================================================
        _____
      <   O   >     WHO IS ON THE MOUNTAIN
        -----

   Counts the people looking at anthonytodd.studio/gothic
   right now, and tells each of them the number.

   Everything else on the site is a plain file, and is
   served before this code is ever asked.

   Nothing about a visitor is stored. The only thing
   known here is how many lines are open.
   ================================================== */

import { DurableObject } from 'cloudflare:workers';

const MINUTE = 60 * 1000;          // in milliseconds

export default {
  /**
   * fetch
   * Runs only when an address matches no file.
   *
   * request  what the visitor asked for
   * env      the summit and the site's files
   * returns  an open line, or the usual "not found"
   */
  async fetch(request, env) {
    const { pathname, host } = new URL(request.url);
    if (pathname !== '/gothic/viewers') return env.ASSETS.fetch(request);

    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('This address only counts viewers.', { status: 426 });
    }

    // Only pages on this site may join the count
    const from = URL.parse(request.headers.get('Origin') ?? '');
    if (from?.host !== host) {
      return new Response('Not from this site.', { status: 403 });
    }

    return env.SUMMIT.getByName('gothic').fetch(request);
  },
};

/**
 * Summit
 * The one place where every line meets. It sleeps while
 * nobody comes or goes, and the lines stay open.
 */
export class Summit extends DurableObject {
  constructor(context, env) {
    super(context, env);

    // Answers "still here" without waking up
    context.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair('here', 'ok')
    );
  }

  /** Someone arrives. */
  async fetch() {
    const [theirs, ours] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(ours);
    ours.serializeAttachment(Date.now());      // when they arrived
    await this.tellEveryone();
    return new Response(null, { status: 101, webSocket: theirs });
  }

  /** Someone leaves. */
  async webSocketClose(socket) {
    await this.tellEveryone(socket);
  }

  /** Someone's connection breaks. */
  async webSocketError(socket) {
    await this.tellEveryone(socket);
  }

  /** Every two minutes, but only while two or more are here. */
  async alarm() {
    await this.tellEveryone();
  }

  /**
   * tellEveryone
   * Counts the open lines and sends the number to each.
   *
   * leaving  a line that is closing, so not counted
   */
  async tellEveryone(leaving) {
    const here = [];
    for (const socket of this.ctx.getWebSockets()) {
      if (socket === leaving || socket.readyState !== WebSocket.OPEN) continue;

      // Pages check in every 40 seconds. Two minutes of
      // silence means they are gone
      const arrived = socket.deserializeAttachment();
      const checked = this.ctx.getWebSocketAutoResponseTimestamp(socket);
      const lastSeen = Math.max(arrived, checked?.getTime() ?? 0);
      if (Date.now() - lastSeen > 2 * MINUTE) {
        socket.close(1001, 'Lost touch');
        continue;
      }
      here.push(socket);
    }

    for (const socket of here) socket.send(String(here.length));

    // Look again soon, in case someone vanishes silently
    if (here.length > 1 && !(await this.ctx.storage.getAlarm())) {
      await this.ctx.storage.setAlarm(Date.now() + 2 * MINUTE);
    }
  }
}
