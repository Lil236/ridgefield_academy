(() => {
  document.querySelectorAll('[data-year]').forEach(node => {
    node.textContent = new Date().getFullYear();
  });

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const mobileNav = window.matchMedia('(max-width: 800px)');

  if (toggle && nav) {
    const closeGroups = (except = null) => {
      nav.querySelectorAll('.nav-group').forEach(group => {
        if (group === except) return;
        group.classList.remove('open');
        group.querySelector(':scope > button')?.setAttribute('aria-expanded', 'false');
      });
    };

    const closeMenu = () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      toggle.textContent = '\u2630';
      closeGroups();
    };

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      toggle.textContent = open ? '\u00d7' : '\u2630';
      if (!open) closeGroups();
    });

    nav.querySelectorAll('.nav-group > button').forEach(button => {
      button.addEventListener('click', () => {
        const group = button.closest('.nav-group');
        const open = !group.classList.contains('open');
        closeGroups(group);
        group.classList.toggle('open', open);
        button.setAttribute('aria-expanded', String(open));
      });
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (mobileNav.matches) closeMenu();
      });
    });

    document.addEventListener('click', event => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeGroups();
      if (mobileNav.matches && !nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });

    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      closeGroups();
      if (mobileNav.matches && nav.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    mobileNav.addEventListener('change', event => {
      if (!event.matches) closeMenu();
    });
  }

  document.querySelectorAll('[data-contact-form]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const status = form.querySelector('.form-status');
      if (status) status.textContent = 'Thank you. Your message is ready, but this site needs a configured email or form service to deliver it to the school.';
      form.reset();
    });
  });
})();
