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
  const lill = getNameOf((today + 3) % 7);
  const lillLill = getNameOf((today + 6) % 7);

  const pageTitle = document.getElementById("page-title");
  // styles.css has one color per weekday.
  pageTitle.dataset.day = (today + 3) % 7;
  const dayName = lill[0].toUpperCase() + lill.slice(1);
  pageTitle.setAttribute("aria-label", `Lill-${dayName}`);

  let letterCount = 0;
  const addLetters = (id, text) => {
    const element = document.getElementById(id);
    element.setAttribute("aria-hidden", "true");
    element.replaceChildren(
      ...Array.from(text, (character) => {
        const letter = document.createElement("span");
        letter.className = "letter";
        letter.textContent = character;
        letter.style.setProperty("--i", letterCount++);
        return letter;
      })
    );
  };

  addLetters("lill", "Lill-");
  addLetters("day-name", dayName);

  [2, 3, 4, 5, 6, 7].map((n) => {
    const element = document.getElementById(`x${n}`);

    const lillDay = (today + 3 * n) % 7;

    element.dataset.day = lillDay;
    element.style.setProperty("--i", n);
    element.classList.toggle("saturday", lillDay === 6);

    element.innerHTML =
      Array.from({ length: n }, (_, i) => "lill-").join("") +
      getNameOf(lillDay);
  });

  if (COFFEE_SLUG) {
    const coffee = document.getElementById("coffee");
    coffee.href = `https://buymeacoffee.com/${COFFEE_SLUG}`;
    coffee.hidden = false;
  }

  const shareTexts = [
    `Glad lill-${lill}! 🎉`,
    `Visste du att det är lill-${lill} idag? Nu vet du. Varsågod.`,
    `Jag kan tyvärr inte jobba idag. Det är lill-${lill}.`,
    `Officiellt besked: idag firar vi lill-${lill}. Klädsel: valfri.`,
    `Idag är det lill-${lill}. Och lill-lill-${lillLill}. Allt hänger ihop.`,
    `Du glömde väl inte att köpa present? Det är ju lill-${lill}!`,
  ];

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const confettiEmojis = ["🎉", "🎊", "🥳", "🍹", "🎈", "💃", "🕺", "✨"];

  const throwConfetti = (x, y) => {
    if (reducedMotion.matches) return;

    for (let i = 0; i < 24; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti";
      piece.setAttribute("aria-hidden", "true");
      piece.textContent = confettiEmojis[i % confettiEmojis.length];
      piece.style.left = `${x}px`;
      piece.style.top = `${y}px`;
      document.body.append(piece);

      const dx = (Math.random() - 0.5) * 500;
      const up = -80 - Math.random() * 220;
      const spin = (Math.random() - 0.5) * 900;

      piece
        .animate(
          [
            { transform: "translate(-50%, -50%) scale(0.3)", opacity: 1 },
            {
              transform: `translate(${dx * 0.6}px, ${up}px) rotate(${spin / 2}deg)`,
              opacity: 1,
              offset: 0.4,
            },
            {
              transform: `translate(${dx}px, 500px) rotate(${spin}deg)`,
              opacity: 0,
            },
          ],
          { duration: 1400 + Math.random() * 900, easing: "ease-out" }
        )
        .finished.finally(() => piece.remove());
    }
  };

  pageTitle.addEventListener("click", (event) => {
    throwConfetti(event.clientX, event.clientY);
  });

  const share = document.getElementById("share");
  const shareLabel = share.textContent;

  const showOnShareButton = (message) => {
    share.textContent = message;
    setTimeout(() => {
      share.textContent = shareLabel;
    }, 2000);
  };

  share.addEventListener("click", async () => {
    const box = share.getBoundingClientRect();
    throwConfetti(box.left + box.width / 2, box.top);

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
