# Gothic Mountain Simulator

A 360 degree winter view from the summit of Gothic Mountain, near Crested Butte, Colorado. The sun, moon, stars and weather follow what is happening up there right now.

**See it:** [anthonytodd.studio/gothic](https://anthonytodd.studio/gothic)

Drag to look around. That's all there is to do.

## What is live

- **Sun, moon, planets and stars** sit where they really are at this minute
- **Weather** comes from the National Weather Service hourly forecast
- **The tag in the corner** counts the people looking right now. It stays hidden until there are at least two

## See other conditions

Add any of these to the address, joined with hyphens. Previews have no viewer tag.

| Kind | Words |
| --- | --- |
| Time | `dawn` `sunrise` `morning` `noon` `afternoon` `sunset` `alpenglow` `dusk` `night`, or a time like `0745` |
| Weather | `clear` `cirrus` `windy` `flurries` `heavy` `lowvis` `blizzard` |
| Light | `pink` `gray` `nomoon` |
| Direction | `az` plus a compass bearing, `up` or `down` plus degrees |

Example: `/gothic#sunset-heavy-pink`

## Files

- `index.html`: the page, the drawing and the sky, with notes throughout
- `scenery.json`: the mountains, stars and town lights
- `geist-mono-digits.woff2`: the numbers in the viewer tag
- `../worker/index.js`: the viewer counter

## Credits

Built by Todd, [linkedin.com/in/yonderism](https://www.linkedin.com/in/yonderism)

- Forecast: National Weather Service
- Star catalog and Milky Way: d3-celestial by Olaf Frohn, BSD 3-Clause (full text in `scenery.json`)
- Icon: Phosphor Icons 2.1, MIT
- Numbers: Geist Mono, SIL Open Font License 1.1
