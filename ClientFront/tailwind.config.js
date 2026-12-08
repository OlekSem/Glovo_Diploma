/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#E57439",
          orangePressed: "#BE361E",
          green: "#204A2D",
          lime: "#7AC167",
        },
        ink: {
          primary: "#121212",
          secondary: "#50555C",
          icon: "#484848",
        },
        field: {
          bg: "#EBEBEB",
          border: "#BFBFBF",
        },
        danger: "#D62828",
      },
      fontFamily: {
        urbanist: ["Urbanist_400Regular"],
        "urbanist-medium": ["Urbanist_500Medium"],
        "urbanist-semibold": ["Urbanist_600SemiBold"],
        "urbanist-bold": ["Urbanist_700Bold"],
      },
    },
  },
  plugins: [],
};

