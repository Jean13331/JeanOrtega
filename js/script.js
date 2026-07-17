const year = document.getElementById("year");
const header = document.querySelector(".header");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("section[id]");
const revealElements = document.querySelectorAll(".reveal");
const PAGE_TITLE = "Jean Ortega | Treinamentos Comportamentais e Liderança";
const ROUTE_TITLES = {
  inicio: "Início",
  formacoes: "Formações",
  trabalhos: "Trabalhos",
  sobre: "Sobre",
  contato: "Contato",
};

let isScrollingToRoute = false;

if (year) {
  year.textContent = new Date().getFullYear();
}

function closeMobileMenu() {
  header?.classList.remove("nav-open");
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Abrir menu");
}

function setActiveNav(routeId) {
  navLinks.forEach((link) => {
    const isMenuLink = link.closest(".menu");
    if (!isMenuLink) {
      return;
    }
    link.classList.toggle("active", link.getAttribute("href") === `#${routeId}`);
  });
}

function updateRoute(routeId, { replace = false } = {}) {
  if (!routeId || !ROUTE_TITLES[routeId]) {
    return;
  }

  const nextHash = `#${routeId}`;
  const currentHash = window.location.hash || "#inicio";

  if (currentHash !== nextHash) {
    const url = `${window.location.pathname}${window.location.search}${nextHash}`;
    if (replace) {
      history.replaceState({ route: routeId }, "", url);
    } else {
      history.pushState({ route: routeId }, "", url);
    }
  }

  document.title = `${ROUTE_TITLES[routeId]} | ${PAGE_TITLE}`;
  setActiveNav(routeId);
}

function scrollToRoute(routeId, { updateHistory = true, replace = false } = {}) {
  const target = document.getElementById(routeId);

  if (!target) {
    return;
  }

  isScrollingToRoute = true;
  const offset = header ? header.offsetHeight + 12 : 0;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({
    top,
    behavior: "smooth",
  });

  if (updateHistory) {
    updateRoute(routeId, { replace });
  } else {
    setActiveNav(routeId);
    document.title = `${ROUTE_TITLES[routeId]} | ${PAGE_TITLE}`;
  }

  window.setTimeout(() => {
    isScrollingToRoute = false;
  }, 700);
}

menuToggle?.addEventListener("click", () => {
  const isOpen = header?.classList.toggle("nav-open");
  menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
});

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");

    if (!href || !href.startsWith("#")) {
      return;
    }

    event.preventDefault();
    const routeId = href.slice(1);

    if (!ROUTE_TITLES[routeId]) {
      return;
    }

    closeMobileMenu();
    scrollToRoute(routeId);
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);

revealElements.forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    if (isScrollingToRoute) {
      return;
    }

    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const id = entry.target.getAttribute("id");
      if (!id || !ROUTE_TITLES[id]) {
        return;
      }

      updateRoute(id, { replace: true });
    });
  },
  { threshold: 0.4, rootMargin: `-${header ? header.offsetHeight : 0}px 0px -45% 0px` }
);

sections.forEach((section) => sectionObserver.observe(section));

window.addEventListener("scroll", () => {
  if (header) {
    header.classList.toggle("scrolled", window.scrollY > 20);
  }
});

window.addEventListener("popstate", () => {
  const routeId = (window.location.hash || "#inicio").slice(1);
  if (ROUTE_TITLES[routeId]) {
    scrollToRoute(routeId, { updateHistory: false });
  }
});

const initialRoute = (window.location.hash || "#inicio").slice(1);
if (ROUTE_TITLES[initialRoute]) {
  if (window.location.hash) {
    window.setTimeout(() => {
      scrollToRoute(initialRoute, { updateHistory: false, replace: true });
    }, 50);
  } else {
    updateRoute("inicio", { replace: true });
  }
}

const carousel = document.querySelector(".carousel");
const carouselTrack = document.querySelector(".carousel-track");
const carouselDots = document.querySelector(".carousel-dots");
const prevBtn = document.querySelector(".carousel-btn.prev");
const nextBtn = document.querySelector(".carousel-btn.next");
const workModal = document.getElementById("work-modal");
const modalTitle = document.getElementById("work-modal-title");
const modalDescription = document.getElementById("work-modal-description");
const modalImage = document.querySelector(".work-gallery-image");
const modalPrevBtn = document.querySelector(".work-gallery-btn.prev");
const modalNextBtn = document.querySelector(".work-gallery-btn.next");
const modalDotsContainer = document.querySelector(".work-gallery-dots");

let currentSlide = 0;
let autoPlayTimer = null;
const AUTO_PLAY_DELAY_MS = 4000;
const PLACEHOLDER_IMAGE = "assets/trabalhos/placeholder.svg";
let currentWorkIndex = 0;
let currentWorkPhotoIndex = 0;

// Edite apenas esta lista para adicionar/remover trabalhos do carrossel.
// Organize as fotos em subpastas: assets/trabalhos/nome-do-trabalho/capa.jpg, imagem-01.jpg...
// Em photos, coloque todas as imagens no array "images" e use um único "alt".
const carouselItems = [
  {
    image: "assets/trabalhos/cargill-raizes-conhecimento/capa.jpg",
    alt: "Imersão Raízes do Conhecimento na planta de biodiesel Cargill Novos Horizontes",
    title: "Raízes do Conhecimento — Cargill",
    description:
      "De 25 a 29 de maio de 2026, participei de uma imersão na planta de biodiesel da Cargill Novos Horizontes, em Anápolis, por meio do programa Raízes do Conhecimento. Foi uma experiência enriquecedora, com foco na cultura Cargill e no desenvolvimento de liderança. O próximo passo é aplicar esse aprendizado na Bioenergia, fortalecendo nossa cultura, alinhando práticas e impulsionando nossos resultados.",
    photos: {
      images: ["assets/trabalhos/cargill-raizes-conhecimento/capa.jpg"],
      alt: "Participação na imersão Raízes do Conhecimento na Cargill Novos Horizontes",
    },
  },
  {
    image: "assets/trabalhos/cargill-workshop-CCTA-2026to2027/capa.png",
    alt: "Workshop do CCTA 2026-2027 na Cargill Bioenergia",
    title: "Workshop do CCTA 2026-2027 — Cargill Bioenergia",
    description:
      "O Workshop do CCTA na Cargill Bioenergia foi um momento de reflexão sobre o papel da liderança diante dos desafios da nova safra. Mais do que falar de resultados, reforçou a importância de colocar os valores da Cargill em prática, promovendo mudanças de comportamento, inovação e compromisso. O futuro da nossa operação começa com a atitude de cada líder. Estamos preparados para os desafios!",
    photos: {
      images: [
        "assets/trabalhos/cargill-workshop-CCTA-2026to2027/capa.png",
        "assets/trabalhos/cargill-workshop-CCTA-2026to2027/imagem-01.png",
        "assets/trabalhos/cargill-workshop-CCTA-2026to2027/imagem-02.png",
        "assets/trabalhos/cargill-workshop-CCTA-2026to2027/imagem-03.png",
        "assets/trabalhos/cargill-workshop-CCTA-2026to2027/imagem-04.png",
        "assets/trabalhos/cargill-workshop-CCTA-2026to2027/imagem-05.png",
        "assets/trabalhos/cargill-workshop-CCTA-2026to2027/imagem-06.png",
        "assets/trabalhos/cargill-workshop-CCTA-2026to2027/imagem-07.png",
      ],
      alt: "Workshop do CCTA 2026-2027 — Cargill Bioenergia",
    },
  },
];

function getWorkPhotos(work) {
  if (work.photos?.images?.length) {
    const alt = work.photos.alt || work.alt;
    return work.photos.images.map((image) => ({ image, alt }));
  }

  if (Array.isArray(work.photos) && work.photos.length) {
    return work.photos.map((photo) =>
      typeof photo === "string" ? { image: photo, alt: work.alt } : photo
    );
  }

  return [{ image: work.image, alt: work.alt }];
}

function renderCarousel() {
  if (!carouselTrack || !carouselDots || !carouselItems.length) {
    return;
  }

  const slidesMarkup = carouselItems
    .map(
      (item, index) => `
      <article class="carousel-slide ${index === 0 ? "active" : ""}">
        <div class="carousel-slide-media">
          <img src="${item.image}" alt="${item.alt}">
        </div>
        <div class="slide-content">
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <button class="btn btn-primary btn-small open-gallery" type="button" data-work-index="${index}">Ver fotos</button>
        </div>
      </article>
    `
    )
    .join("");

  const dotsMarkup = carouselItems
    .map(
      (_, index) =>
        `<button class="dot ${index === 0 ? "active" : ""}" type="button" aria-label="Ir para slide ${
          index + 1
        }"></button>`
    )
    .join("");

  carouselTrack.innerHTML = slidesMarkup;
  carouselDots.innerHTML = dotsMarkup;

  carouselTrack.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => {
      if (image.src.endsWith(PLACEHOLDER_IMAGE)) {
        return;
      }
      image.src = PLACEHOLDER_IMAGE;
    });
  });
}

renderCarousel();

const slides = document.querySelectorAll(".carousel-slide");
const dots = document.querySelectorAll(".dot");
const openGalleryButtons = document.querySelectorAll(".open-gallery");

function updateCarousel(index) {
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === index);
  });

  dots.forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === index);
  });
}

function showNextSlide() {
  if (!slides.length) {
    return;
  }
  currentSlide = (currentSlide + 1) % slides.length;
  updateCarousel(currentSlide);
}

function showPrevSlide() {
  if (!slides.length) {
    return;
  }
  currentSlide = (currentSlide - 1 + slides.length) % slides.length;
  updateCarousel(currentSlide);
}

function startAutoPlay() {
  if (!slides.length) {
    return;
  }
  stopAutoPlay();
  autoPlayTimer = window.setInterval(showNextSlide, AUTO_PLAY_DELAY_MS);
}

function stopAutoPlay() {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
  }
}

function updateModalPhoto() {
  const work = carouselItems[currentWorkIndex];
  const photos = getWorkPhotos(work);
  const currentPhoto = photos[currentWorkPhotoIndex];

  if (!modalImage || !modalDotsContainer || !modalTitle || !modalDescription) {
    return;
  }

  modalTitle.textContent = work.title;
  modalDescription.textContent = work.description;
  modalImage.src = currentPhoto.image;
  modalImage.alt = currentPhoto.alt || work.alt;
  modalImage.onerror = () => {
    modalImage.src = PLACEHOLDER_IMAGE;
  };

  const dotsMarkup = photos
    .map(
      (_, index) =>
        `<button class="gallery-dot ${index === currentWorkPhotoIndex ? "active" : ""}" type="button" aria-label="Ir para foto ${
          index + 1
        }" data-photo-index="${index}"></button>`
    )
    .join("");

  modalDotsContainer.innerHTML = dotsMarkup;
  modalDotsContainer.querySelectorAll(".gallery-dot").forEach((dotButton) => {
    dotButton.addEventListener("click", () => {
      const photoIndex = Number(dotButton.getAttribute("data-photo-index"));
      currentWorkPhotoIndex = photoIndex;
      updateModalPhoto();
    });
  });
}

function openWorkModal(workIndex) {
  if (!workModal || !carouselItems[workIndex]) {
    return;
  }
  stopAutoPlay();
  currentWorkIndex = workIndex;
  currentWorkPhotoIndex = 0;
  workModal.classList.add("open");
  workModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  updateModalPhoto();
}

function closeWorkModal() {
  if (!workModal) {
    return;
  }
  workModal.classList.remove("open");
  workModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  startAutoPlay();
}

function showNextModalPhoto() {
  const work = carouselItems[currentWorkIndex];
  const photos = getWorkPhotos(work);
  currentWorkPhotoIndex = (currentWorkPhotoIndex + 1) % photos.length;
  updateModalPhoto();
}

function showPrevModalPhoto() {
  const work = carouselItems[currentWorkIndex];
  const photos = getWorkPhotos(work);
  currentWorkPhotoIndex = (currentWorkPhotoIndex - 1 + photos.length) % photos.length;
  updateModalPhoto();
}

if (slides.length && dots.length && carousel) {
  nextBtn?.addEventListener("click", () => {
    showNextSlide();
    startAutoPlay();
  });

  prevBtn?.addEventListener("click", () => {
    showPrevSlide();
    startAutoPlay();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      currentSlide = index;
      updateCarousel(currentSlide);
      startAutoPlay();
    });
  });

  carousel.addEventListener("mouseenter", stopAutoPlay);
  carousel.addEventListener("mouseleave", startAutoPlay);

  startAutoPlay();
}

openGalleryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const workIndex = Number(button.getAttribute("data-work-index"));
    openWorkModal(workIndex);
  });
});

modalNextBtn?.addEventListener("click", showNextModalPhoto);
modalPrevBtn?.addEventListener("click", showPrevModalPhoto);

workModal?.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  if (target.dataset.closeModal === "true") {
    closeWorkModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (!workModal?.classList.contains("open")) {
    return;
  }

  if (event.key === "Escape") {
    closeWorkModal();
  }
  if (event.key === "ArrowRight") {
    showNextModalPhoto();
  }
  if (event.key === "ArrowLeft") {
    showPrevModalPhoto();
  }
});
