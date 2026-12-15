// Generated from the live Fjord template (names, prices, badges, images and collections).
export const PRODUCTS = [
  {
    "slug": "sage",
    "name": "Sage",
    "collection": "wood",
    "price": 320,
    "old": 640,
    "badge": "50% OFF",
    "image": "https://framerusercontent.com/images/ggJfZ3SXgLDkDSgbnlBWaFUxmPk.png"
  },
  {
    "slug": "venn",
    "name": "Venn",
    "collection": "dark",
    "price": 420,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/yYLWsSIThGzudn2zKw0Wb4koj8.png"
  },
  {
    "slug": "holt",
    "name": "Holt",
    "collection": "wood",
    "price": 320,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/SYAR7zTVigzC7mgv745HOH4dmg.png"
  },
  {
    "slug": "noor",
    "name": "Noor",
    "collection": "wood",
    "price": 300,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/vTrJfjXHGV0J4ECovLJuNPdGg8.png"
  },
  {
    "slug": "haven",
    "name": "Haven",
    "collection": "modern",
    "price": 320,
    "old": 640,
    "badge": "50% OFF",
    "image": "https://framerusercontent.com/images/yYHBRzt10DB4XejQ5Ryjy1WcDFw.png"
  },
  {
    "slug": "elm",
    "name": "Elm",
    "collection": "modern",
    "price": 280,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/ymzPiAu4uaJ0K3vu595O2xdpyWY.png"
  },
  {
    "slug": "kapp",
    "name": "Kapp",
    "collection": "wood",
    "price": 280,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/iJjf4vyN8lA7ss2czi2hH8XBJ5Y.png"
  },
  {
    "slug": "sol",
    "name": "Sol",
    "collection": "dark",
    "price": 300,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/AI4t0V6X3l1WLYpNSHg1ozW2k.png"
  },
  {
    "slug": "runa",
    "name": "Runa",
    "collection": "wood",
    "price": 300,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/iNpQffoQhCjWmeui2qONazlqcE.png"
  },
  {
    "slug": "nest",
    "name": "Nest",
    "collection": "modern",
    "price": 450,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/iZcQmYN9TR0h0ayggDdZtavX6Y.png"
  },
  {
    "slug": "fynn",
    "name": "Fynn",
    "collection": "modern",
    "price": 300,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/WQ3VMw7niBNgeQjj1akO6nm6kuk.png"
  },
  {
    "slug": "lykke",
    "name": "Lykke",
    "collection": "modern",
    "price": 220,
    "old": null,
    "badge": "54% OFF",
    "image": "https://framerusercontent.com/images/TBjf6f4a48NH4ch4WosP8wEFjo.png"
  },
  {
    "slug": "alba",
    "name": "Alba",
    "collection": "dark",
    "price": 300,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/KYhZO1pmfX4LDft5WMSVAWsNy7A.png"
  },
  {
    "slug": "sona",
    "name": "Sona",
    "collection": "modern",
    "price": 420,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/RfDZQ94bDDSEjQrcQ9AWyy4MlhU.png"
  },
  {
    "slug": "fjord",
    "name": "Fjord",
    "collection": "wood",
    "price": 320,
    "old": null,
    "badge": "",
    "image": "https://framerusercontent.com/images/YHEwx34vsINoWnulUmqZ0xKQ6Oc.png"
  },
  {
    "slug": "skala",
    "name": "Skala",
    "collection": "dark",
    "price": 210,
    "old": 420,
    "badge": "50% OFF",
    "image": "https://framerusercontent.com/images/LWD4822KCHnWOlyOH4PqORY.png"
  }
]

export const COLLECTIONS = [
  { key: 'dark', title: 'Dark' },
  { key: 'modern', title: 'Modern' },
  { key: 'wood', title: 'Wood' },
]

export const bySlug = (s) => PRODUCTS.find((p) => p.slug === s)
export const money = (n) => `${Number(n).toFixed(2).replace('.', ',')}\u00a0\u20ac`
