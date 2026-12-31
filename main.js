// The part after buymeacoffee.com/. The button stays hidden while this is empty.
const COFFEE_SLUG = "fippli";

(function () {
  const weekNames = [
    "söndag",
    "måndag",
    "tisdag",
    "onsdag",
    "torsdag",
    "fredag",
    "lördag",
  ];

  const getNameOf = (n) => weekNames[n];
  const today = new Date().getDay();
  const pageTitle = document.getElementById("day-name");

  pageTitle.innerHTML = getNameOf((today + 3) % 7);

  [2, 3, 4, 5, 6, 7].map((n) => {
    const element = document.getElementById(`x${n}`);

    const lillDay = (today + 3 * n) % 7;

    if (lillDay === 6) {
      element.style.color = "#000000";
    }

    element.innerHTML =
      Array.from({ length: n }, (_, i) => "lill-").join("") +
      getNameOf(lillDay);
  });

  if (COFFEE_SLUG) {
    const coffee = document.getElementById("coffee");
    coffee.href = `https://buymeacoffee.com/${COFFEE_SLUG}`;
    coffee.hidden = false;
  }

  const lill = getNameOf((today + 3) % 7);
  const lillLill = getNameOf((today + 6) % 7);
  const shareTexts = [
    `Glad lill-${lill}! 🎉`,
    `Visste du att det är lill-${lill} idag? Nu vet du. Varsågod.`,
    `Jag kan tyvärr inte jobba idag. Det är lill-${lill}.`,
    `Officiellt besked: idag firar vi lill-${lill}. Klädsel: valfri.`,
    `Idag är det lill-${lill}. Och lill-lill-${lillLill}. Allt hänger ihop.`,
    `Du glömde väl inte att köpa present? Det är ju lill-${lill}!`,
  ];

  const share = document.getElementById("share");
  const shareLabel = share.textContent;

  const showOnShareButton = (message) => {
    share.textContent = message;
    setTimeout(() => {
      share.textContent = shareLabel;
    }, 2000);
  };

  share.addEventListener("click", async () => {
    const text = shareTexts[Math.floor(Math.random() * shareTexts.length)];
    const url = "https://lilldag.se/";

    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        showOnShareButton("📋 Kopierat! Klistra in hos en vän");
      }
    } catch (error) {
      // AbortError means that the visitor closed the share sheet.
      if (error.name !== "AbortError") {
        showOnShareButton("😢 Det gick inte att dela");
      }
    }
  });
})();
