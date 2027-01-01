const icons={
 rainbow:`<path d="M5 46a27 27 0 0 1 54 0H40a8 8 0 0 0-16 0Z" fill="#ff8582"/><path d="M12 45a20 20 0 0 1 40 0" stroke="#ffdb52" stroke-width="6"/><path d="M18 45a14 14 0 0 1 28 0" stroke="#60d6be" stroke-width="6"/><path d="M8 54a6 6 0 0 1 0-12 8 8 0 0 1 15 1 5.5 5.5 0 0 1 0 11ZM41 54a6 6 0 0 1 0-12 8 8 0 0 1 15 1 5.5 5.5 0 0 1 0 11Z" fill="#fff"/><path d="M49 4l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#ffd656" stroke-width="2.6"/>`,
 learn:`<path d="M20 50L12 60M44 50L52 60M31 5V14"/><rect x="5" y="12" width="54" height="39" rx="7" fill="#ffbc66"/><rect x="10" y="17" width="44" height="29" rx="4" fill="#fffbe4" stroke="none"/><path d="M32 42C7 26 24 16 32 26C40 16 57 26 32 42Z" fill="#ff8397" stroke="#db576e"/>`,
 pencil:`<g transform="rotate(40 32 32)"><rect x="22" y="4" width="20" height="50" rx="5" fill="#ff8891"/><path d="M22 18H42V44L32 61L22 44Z" fill="#ffe3ab"/><path d="M22 18H42V44L36 42L32 45L27 42L22 44Z" fill="#ffbe35"/><path d="M29 56L32 61L35 56Z" fill="#61442c"/><path d="M22 14H42V20H22Z" fill="#fffef8"/><path d="M29 24V37" stroke="#fff8ba"/></g>`,
 book:`<path d="M4 14Q20 10 32 21Q44 10 60 14V53Q45 49 32 57Q18 49 4 53Z" fill="#5ebffa"/><path d="M8 9Q20 6 32 16Q44 6 56 9V46Q44 43 32 51Q20 43 8 46Z" fill="#fffdf4"/><path d="M32 16V50"/><path d="M13 38L20 26L27 38Z" fill="#79d5a0" stroke="#51b781"/><circle cx="44" cy="25" r="6" fill="#ffbe32" stroke="#ef992e"/>`,
 wand:`<path d="M6 53L35 25L42 32L14 61Q7 62 6 53Z" fill="#b299ff"/><path d="M15 45L22 52"/><path fill="#ffd546" d="M36 5Q38 1 42 6L47 14L58 16Q62 18 59 22L51 29L52 39Q52 44 47 42L37 37L28 41Q23 42 24 38L26 27L18 19Q16 15 21 14L32 13Z"/><path stroke="#f59542" d="M9 6V16M4 11H14M48 50V60M43 55H53"/>`,
 brush:`<path d="M26 31C37 13 50 0 57 6S50 26 35 37Z" fill="#ffb642"/><path d="M40 22L52 11" stroke="#ffe194" stroke-width="4"/><path d="M21 32L30 22L42 34L31 42Z" fill="#cde7f3"/><path d="M26 29L35 38"/><path d="M5 54C14 50 7 36 20 32Q31 29 34 41C37 56 16 63 5 54Z" fill="#4caafa"/><path d="M16 47Q16 40 22 39" stroke="#aff0ff" stroke-width="4"/>`,
 eraser:`<g transform="rotate(37 32 32)"><rect x="16" y="5" width="32" height="54" rx="7" fill="#ff939e"/><path d="M16 25H48V50Q48 59 41 59H23Q16 59 16 51Z" fill="#ffbdc6"/><path d="M16 22H48V41H16Z" fill="#9edbff"/><path d="M16 27H48" stroke="#e9fcff" stroke-width="3"/><path d="M23 16Q23 11 28 11" stroke="#ffe4ed" stroke-width="4"/></g>`,
 fill:`<path d="M26 10L53 36L31 57Q27 60 22 56L5 39Q2 36 5 31Z" fill="#81dfc8"/><path d="M8 31L26 13L45 31Z" fill="#edfff8" stroke="none"/><path d="M7 31H47L55 37" stroke="#316f60"/><path d="M23 22C10 1 26 -4 30 18V22"/><circle cx="30" cy="23" r="3" fill="#4f574c"/><path d="M54 42Q41 59 54 59Q66 59 54 42Z" fill="#52cda9"/><path d="M12 37L19 44" stroke="#ddfff0" stroke-width="4"/>`,
 sticker:`<g transform="rotate(-12 32 32)"><path d="M57 31Q57 7 32 6A26 26 0 1 0 32 58Q41 58 47 51L56 40Q58 36 57 31" fill="#ffda46"/><path d="M37 57Q39 39 56 38L50 48Q46 54 37 57Z" fill="#fff"/><path d="M22 24v5M40 24v5M25 36Q31 44 37 36" stroke-width="4"/><path d="M14 34h3m27 0h3" stroke="#ff9568" stroke-width="5"/></g>`,
 shape:`<path d="M30 7Q32 3 35 7L52 36H12Z" fill="#be9bf8"/><rect x="5" y="28" width="28" height="28" rx="5" fill="#6ec7ff"/><circle cx="45" cy="43" r="15" fill="#ff8d87"/><path d="M12 40V35H18M38 41Q39 37 43 36" stroke="#fff" stroke-width="3"/>`,
 gallery:`<rect x="6" y="13" width="46" height="42" rx="7" transform="rotate(-12 29 34)" fill="#ffcc59"/><rect x="12" y="12" width="46" height="42" rx="7" fill="#a5ddff"/><circle cx="44" cy="24" r="5" fill="#fff8c0" stroke="none"/><path d="M12 43L27 29L40 42L48 35L58 44V47Q58 54 51 54H19Q12 54 12 47Z" fill="#80d394"/>`,
 save:'<path d="M32 9V40M18 27L32 41L46 27M9 39V49Q9 55 16 55H48Q55 55 55 49V39"/>',
 undo:'<path d="M23 12L8 27L23 42M11 27H35Q55 27 54 48V51"/>',
 redo:'<g transform="translate(64 0) scale(-1 1)"><path d="M23 12L8 27L23 42M11 27H35Q55 27 54 48V51"/></g>',
 trash:'<path d="M10 17H54M24 16V9H40V16M15 18L18 51Q18 56 24 56H40Q46 56 46 51L49 18M27 27V44M37 27V44"/>',
 expand:'<path d="M10 26V11H25M39 11H54V26M10 38V53H25M39 53H54V38"/>',
 shrink:'<path d="M25 10V25H10M39 10V25H54M25 54V39H10M39 54V39H54"/>',
 close:'<path d="M14 14L50 50M50 14L14 50"/>',
 plus:'<path d="M32 12V52M12 32H52"/>', check:'<path d="M11 33L25 47L53 17" stroke-width="8"/>',
}
function icon(n){
 const line=['save','undo','redo','trash','expand','shrink','close','plus','check'].includes(n)
 return `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="${line?'currentColor':'#5c4031'}" stroke-width="${line?5.6:3.3}" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`
}
