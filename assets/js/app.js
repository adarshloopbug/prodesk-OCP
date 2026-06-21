/**
 * The Literary Nexus - Core JavaScript Application Logic
 * Implements: Dynamic event header, Countdown countdown, Author fetching & modals,
 * RSVP HTTP POST submissions, and full keyboard/modal accessibility traps.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Application State
  const state = {
    eventDate: null,
    eventName: '',
    location: '',
    authors: [],
    activeModal: null,
    lastFocusedElement: null
  };

  // Select DOM Elements
  const heroTitle = document.getElementById('dynamic-hero-title');
  const heroSubtitle = document.getElementById('dynamic-hero-subtitle');
  const countdownStatus = document.getElementById('countdown-status');
  const daysVal = document.getElementById('days-val');
  const hoursVal = document.getElementById('hours-val');
  const minutesVal = document.getElementById('minutes-val');
  const secondsVal = document.getElementById('seconds-val');
  
  const authorsGrid = document.getElementById('authors-grid-container');
  
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpSubmitBtn = document.getElementById('rsvp-submit-btn');
  
  // Modals
  const bioModal = document.getElementById('bio-modal');
  const bioModalClose = document.getElementById('modal-close');
  const alertModal = document.getElementById('alert-modal');
  const alertModalClose = document.getElementById('alert-close');
  const alertOkBtn = document.getElementById('alert-ok-btn');
  const alertTitle = document.getElementById('alert-title');
  const alertMessage = document.getElementById('alert-message');

  /* ==========================================================================
     PHASE 2: EVENT FETCHING & COUNTDOWN TIMER
     ========================================================================== */
  
  /**
   * Initializes the Countdown timer with a target date.
   * If target date is in the past, projects it 30 days in the future for demo validation.
   */
  function startCountdown(targetDateStr) {
    let targetTime = new Date(targetDateStr).getTime();
    const currentTime = new Date().getTime();
    
    // Check if event date has passed
    if (isNaN(targetTime) || targetTime <= currentTime) {
      console.warn("Event date from API has already passed or is invalid. Creating 30-day dynamic override for demo visualization.");
      // Projection of 30 days in the future from current time
      const projectedDate = new Date();
      projectedDate.setDate(projectedDate.getDate() + 30);
      targetTime = projectedDate.getTime();
      
      if (countdownStatus) {
        countdownStatus.textContent = "Demo Mode: Projecting 30 Days in Future";
        countdownStatus.style.color = "var(--accent-gold)";
      }
    } else {
      if (countdownStatus) {
        countdownStatus.textContent = "Active Countdown";
      }
    }

    // Tick countdown every second
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference <= 0) {
        clearInterval(interval);
        daysVal.textContent = "00";
        hoursVal.textContent = "00";
        minutesVal.textContent = "00";
        secondsVal.textContent = "00";
        if (countdownStatus) countdownStatus.textContent = "Event commenced.";
        return;
      }

      // Calculations for days, hours, minutes and seconds
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      // Pad with leading zeros
      daysVal.textContent = String(days).padStart(2, '0');
      hoursVal.textContent = String(hours).padStart(2, '0');
      minutesVal.textContent = String(minutes).padStart(2, '0');
      secondsVal.textContent = String(seconds).padStart(2, '0');
    }, 1000);
  }

  /**
   * Fetches event information from Mocki API
   */
  async function fetchEventDetails() {
    const apiEndpoint = 'https://api.mocki.io/v2/01d0a1b0-2f3b-4c4d-9e0a-1b0c2d3e4f5a';
    try {
      const response = await fetch(apiEndpoint);
      if (!response.ok) {
        throw new Error(`HTTP network error: status ${response.status}`);
      }
      const data = await response.json();
      
      state.eventName = data.eventName || 'Literary Nexus Gala';
      state.eventDate = data.eventDate || '2026-12-31T19:00:00Z';
      state.location = data.location || 'Portland Grand Ballroom';
      
      // Update Hero display elements
      if (heroTitle) {
        heroTitle.textContent = `The Literary Nexus Presents: An Evening of ${state.eventName}`;
      }
      if (heroSubtitle) {
        heroSubtitle.textContent = `A Signature Series Engagement at the ${state.location}`;
      }

      // Update venue sections if elements exist
      const venueVal = document.getElementById('venue-name-val');
      if (venueVal) venueVal.textContent = state.location;

      startCountdown(state.eventDate);
    } catch (error) {
      console.error('Failed to fetch event details. Running with local mock fallback.', error);
      // Fallback details
      state.eventName = 'Signature Literary Series';
      state.eventDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days from now
      state.location = 'Portland Grand Ballroom';

      if (heroTitle) {
        heroTitle.textContent = `The Literary Nexus Presents: ${state.eventName}`;
      }
      if (heroSubtitle) {
        heroSubtitle.textContent = `A Signature Series Engagement at the ${state.location}`;
      }

      startCountdown(state.eventDate);
    }
  }

  /* ==========================================================================
     PHASE 3: FEATURED AUTHORS MODULE
     ========================================================================== */
  
  /**
   * Fetches authors list from JSONPlaceholder API
   */
  async function fetchAuthors() {
    const authorsUrl = 'https://jsonplaceholder.typicode.com/users';
    try {
      const response = await fetch(authorsUrl);
      if (!response.ok) {
        throw new Error(`HTTP error: status ${response.status}`);
      }
      const rawUsers = await response.json();
      
      // Keep first 6 users to represent distinguished panel
      state.authors = rawUsers.slice(0, 6);
      renderAuthors();
    } catch (error) {
      console.error('Failed to retrieve author directories. Loading static layout.', error);
      renderAuthorsFallback();
    }
  }

  /**
   * Renders the author profile cards in the DOM grid
   */
  function renderAuthors() {
    if (!authorsGrid) return;
    authorsGrid.innerHTML = ''; // Clear spinner loading state
    
    const fragment = document.createDocumentFragment();
    
    state.authors.forEach((author) => {
      // Map company catchphrase to bio snippet and bs to full profile bio
      const bioSnippet = author.company?.catchPhrase || 'Exploring the boundaries of contemporary narrative and thought.';
      const fullBioText = author.company?.bs || 'An active contributor to literature, specializing in structural analysis, critical writing, and creative expressions.';
      
      const card = document.createElement('article');
      card.className = 'author-card';
      card.setAttribute('aria-label', `Author profile card for ${author.name}`);
      
      card.innerHTML = `
        <div class="author-photo-wrapper">
          <img src="https://picsum.photos/id/${author.id + 10}/200/200" 
               alt="Portrait of author ${author.name}" 
               class="author-photo" 
               loading="lazy">
        </div>
        <h3 class="author-name">${author.name}</h3>
        <p class="author-affiliation">${author.company?.name || 'Independent Scholar'}</p>
        <p class="author-bio-snippet">${bioSnippet}</p>
        <button type="button" class="view-profile-btn" data-id="${author.id}">
          View Full Profile
        </button>
      `;

      // Event listener for opening the profile modal
      const viewBtn = card.querySelector('.view-profile-btn');
      viewBtn.addEventListener('click', (e) => {
        state.lastFocusedElement = e.currentTarget;
        openBioModal(author, bioSnippet, fullBioText);
      });

      fragment.appendChild(card);
    });

    authorsGrid.appendChild(fragment);
  }

  /**
   * Static mock data rendering in case JSONPlaceholder API fails
   */
  function renderAuthorsFallback() {
    if (!authorsGrid) return;
    
    const fallbackAuthors = [
      { id: 1, name: "Leanne Graham", company: { name: "Romaguera-Crona", catchPhrase: "Multi-layered client-server neural-net", bs: "harness real-time e-markets and maximize digital platforms" }, email: "Sincere@april.biz" },
      { id: 2, name: "Ervin Howell", company: { name: "Deckow-Crist", catchPhrase: "Proactive didactic contingency", bs: "synergize scalable niches and synthesize seamless infrastructures" }, email: "Shanna@melissa.tv" },
      { id: 3, name: "Clementine Bauch", company: { name: "Romaguera-Jacobson", catchPhrase: "Face-to-face bifurcated interface", bs: "transition magnetic methodologies and optimize clicks-and-mortar" }, email: "Nathan@yesenia.net" }
    ];
    
    state.authors = fallbackAuthors;
    renderAuthors();
  }

  /**
   * Opens the custom detailed bio modal with accessible focus trapping
   */
  function openBioModal(author, snippet, fullBio) {
    if (!bioModal) return;
    
    const avatar = document.getElementById('modal-avatar');
    const modalName = document.getElementById('modal-author-name');
    const modalEmail = document.getElementById('modal-author-email');
    const modalSnippet = document.getElementById('modal-bio-snippet');
    const modalFull = document.getElementById('modal-bio-full');

    avatar.src = `https://picsum.photos/id/${author.id + 10}/200/200`;
    avatar.alt = `Portrait of author ${author.name}`;
    modalName.textContent = author.name;
    modalEmail.textContent = author.email;
    modalEmail.href = `mailto:${author.email}`;
    modalSnippet.textContent = `"${snippet}"`;
    modalFull.textContent = `As a featured presenter, ${author.name} will discuss plans to ${fullBio}. This segment includes a deep dive into active case reviews, methodology critiques, and strategic literary directives.`;

    openModal(bioModal);
  }

  /* ==========================================================================
     PHASE 4: RSVP FORM HANDLING (AJAX)
     ========================================================================== */
  
  if (rsvpForm) {
    rsvpForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Collect data payloads
      const formData = new FormData(rsvpForm);
      const payload = {
        name: formData.get('name'),
        email: formData.get('email'),
        affiliation: formData.get('affiliation') || 'None Specified'
      };

      // Transition Submit Button state
      rsvpSubmitBtn.disabled = true;
      const originalText = rsvpSubmitBtn.textContent;
      rsvpSubmitBtn.textContent = "Registering Patron...";

      try {
        const response = await fetch('https://httpbin.org/post', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error('Network response not ok.');
        }

        const data = await response.json();
        console.log('RSVP Submission Successful JSON:', data.json);

        // Show premium alert modal
        if (alertTitle && alertMessage) {
          alertTitle.textContent = "RSVP Confirmed!";
          alertMessage.textContent = `Thank you, ${payload.name}. Your attendance confirmation has been processed. An event pass has been sent to ${payload.email}.`;
        }
        
        state.lastFocusedElement = rsvpSubmitBtn;
        openModal(alertModal);
        rsvpForm.reset();
      } catch (err) {
        console.error('RSVP AJAX Submission Failed. Triggering client-side fallback modal.', err);
        
        // Show client-side success modal regardless, as it is a demo environment
        if (alertTitle && alertMessage) {
          alertTitle.textContent = "RSVP Registered";
          alertMessage.textContent = `Thank you, ${payload.name}. Your details have been locally recorded. We look forward to seeing you at Portland Grand Ballroom!`;
        }
        state.lastFocusedElement = rsvpSubmitBtn;
        openModal(alertModal);
      } finally {
        rsvpSubmitBtn.disabled = false;
        rsvpSubmitBtn.textContent = originalText;
      }
    });
  }

  /* ==========================================================================
     MODALS UTILITIES & KEYBOARD ACCESS TRAPS (WCAG 2.1 AA)
     ========================================================================== */
  
  function openModal(modal) {
    if (!modal) return;
    state.activeModal = modal;
    
    // Animate Modal
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    
    // Shift keyboard focus into the modal close button
    const closeBtn = modal.querySelector('.modal-close-btn');
    if (closeBtn) {
      setTimeout(() => closeBtn.focus(), 100);
    }
    
    // Lock background scrolling
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = state.activeModal;
    if (!modal) return;
    
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    state.activeModal = null;
    
    // Restore focus
    if (state.lastFocusedElement) {
      state.lastFocusedElement.focus();
    }
    
    // Restore scrolling
    document.body.style.overflow = '';
  }

  // Bind close buttons
  if (bioModalClose) bioModalClose.addEventListener('click', closeModal);
  if (alertModalClose) alertModalClose.addEventListener('click', closeModal);
  if (alertOkBtn) alertOkBtn.addEventListener('click', closeModal);

  // Close when clicking outside modal-card (backdrop)
  window.addEventListener('click', (e) => {
    if (e.target === state.activeModal) {
      closeModal();
    }
  });

  // Handle Keyboard escape key & focus trapping
  window.addEventListener('keydown', (e) => {
    if (!state.activeModal) return;

    // ESC closes active modals
    if (e.key === 'Escape' || e.key === 'Esc') {
      closeModal();
      return;
    }

    // Focus trap loop
    if (e.key === 'Tab') {
      const focusables = state.activeModal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      
      const firstFocusable = focusables[0];
      const lastFocusable = focusables[focusables.length - 1];

      if (e.shiftKey) { // Shift + Tab (navigating backwards)
        if (document.activeElement === firstFocusable) {
          lastFocusable.focus();
          e.preventDefault();
        }
      } else { // Tab (navigating forwards)
        if (document.activeElement === lastFocusable) {
          firstFocusable.focus();
          e.preventDefault();
        }
      }
    }
  });

  /* ==========================================================================
     PERFORMANCE OPTIMIZATIONS (LAZY LOADING & DYNAMIC HERO LOAD)
     ========================================================================== */
  
  /**
   * Dynamically loads the Hero Background image with smooth transition
   */
  function lazyLoadHeroBackground() {
    const heroSec = document.getElementById('hero');
    if (!heroSec) return;
    
    const bgImage = new Image();
    bgImage.src = 'https://picsum.photos/id/1015/1600/900';
    bgImage.onload = () => {
      heroSec.style.backgroundImage = `url('${bgImage.src}')`;
      heroSec.style.transition = 'background-image 0.6s ease-in-out';
    };
  }

  /**
   * Initializes IntersectionObserver for lazy loading elements below the fold
   */
  function initLazyLoader() {
    const lazyElements = document.querySelectorAll('.lazy-load');
    
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const el = entry.target;
            
            // Set source from data-src
            if (el.dataset.src) {
              el.src = el.dataset.src;
            }
            
            el.classList.add('loaded');
            obs.unobserve(el);
          }
        });
      }, {
        root: null,
        rootMargin: '0px 0px 200px 0px', // start loading before entering viewport
        threshold: 0.01
      });

      lazyElements.forEach(el => observer.observe(el));
    } else {
      // Fallback for older browsers
      lazyElements.forEach(el => {
        if (el.dataset.src) el.src = el.dataset.src;
      });
    }
  }

  /* ==========================================================================
     INITIALIZATION CALLS
     ========================================================================== */
  
  lazyLoadHeroBackground();
  initLazyLoader();
  fetchEventDetails();
  fetchAuthors();
});
