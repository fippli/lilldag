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

    const text = document.createElement("span");
    text.textContent = "lill-".repeat(n) + getNameOf(lillDay);
    element.replaceChildren(text);
  });

  const contentSize = (box) => {
    const style = getComputedStyle(box);
    return {
      width:
        box.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight),
      height:
        box.clientHeight -
        parseFloat(style.paddingTop) -
        parseFloat(style.paddingBottom),
    };
  };

  // The title does not wrap, so its width grows linearly with the font size.
  const fitTitle = () => {
    const text = document.getElementById("title-text");
    pageTitle.style.fontSize = "100px";
    const scale = contentSize(pageTitle).width / text.offsetWidth;
    // One pixel of margin, because browsers round glyph widths.
    pageTitle.style.fontSize = `${Math.floor(100 * scale) - 1}px`;
  };

  // The tiles wrap after hyphens, so search for the largest size that fits.
  const fitTile = (tile) => {
    const text = tile.firstElementChild;
    const { width, height } = contentSize(tile);
    let low = 8;
    let high = 200;

    while (high - low > 0.5) {
      const size = (low + high) / 2;
      tile.style.fontSize = `${size}px`;
      const fits = text.scrollWidth <= width && text.offsetHeight <= height;
      if (fits) low = size;
      else high = size;
    }

    tile.style.fontSize = `${low}px`;
  };

  const fitAll = () => {
    fitTitle();
    document.querySelectorAll("#days p").forEach(fitTile);
  };

  fitAll();
  new ResizeObserver(fitAll).observe(document.getElementById("days"));
  document.fonts.addEventListener("loadingdone", fitAll);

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
  const shareLabel = document.getElementById("share-label");
  const shareText = shareLabel.textContent;

  const showOnShareButton = (message) => {
    shareLabel.textContent = message;
    setTimeout(() => {
      shareLabel.textContent = shareText;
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
        showOnShareButton("Kopierat!");
      }
    } catch (error) {
      // AbortError means that the visitor closed the share sheet.
      if (error.name !== "AbortError") {
        showOnShareButton("Gick inte");
      }
    }
  });
})();
