// Add your backend address here when certificate checking is ready
const CERTIFICATE_API = '';

// Shortcuts for finding elements
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Mobile menu
const nav = $('nav');
$('#menu').addEventListener('click', () => nav.classList.toggle('open'));
$$('.sub-btn').forEach((button) => {
  button.addEventListener('click', () => button.parentElement.classList.toggle('open'));
});
nav.addEventListener('click', (event) => {
  if (event.target.tagName === 'A') nav.classList.remove('open');
});

// Back to top and footer year
window.addEventListener('scroll', () => { $('#top').hidden = window.scrollY < 400; });
$('#top').addEventListener('click', () => window.scrollTo(0, 0));
$('#year').textContent = new Date().getFullYear();

// Projects: show four first, the rest after "Explore more"
const moreButton = $('#more');
let filter = 'All';
let expanded = false;

function updateProjects() {
  let count = 0;
  $$('[data-category]').forEach((card) => {
    const match = filter === 'All' || card.dataset.category === filter;
    if (match) count++;
    card.hidden = !match;
    card.classList.toggle('extra', !expanded && count > 4);
  });
  moreButton.hidden = count <= 4;
  moreButton.textContent = expanded ? 'Show less' : 'Explore more';
  moreButton.setAttribute('aria-expanded', expanded);
}

moreButton.addEventListener('click', () => {
  expanded = !expanded;
  updateProjects();
});

$$('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    expanded = false;
    updateProjects();
  });
});
updateProjects();

// Technology logos: add a copy so the slide loops without a gap
const logoCopy = $('.logos').cloneNode(true);
logoCopy.setAttribute('aria-hidden', 'true');
$('.track').appendChild(logoCopy);

// Our process: fill the line and light up each step while scrolling
const timeline = $('.timeline');

if (timeline && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  timeline.classList.add('animate');

  const updateTimeline = () => {
    const trigger = window.innerHeight * 0.75;
    const box = timeline.getBoundingClientRect();
    const progress = Math.min(Math.max((trigger - box.top) / box.height, 0), 1);
    timeline.style.setProperty('--p', progress);

    $$('.timeline li').forEach((step) => {
      const reached = step.getBoundingClientRect().top + 40 < trigger;
      step.classList.toggle('lit', reached);
      if (reached) step.classList.add('seen'); // card stays visible once shown
    });
  };

  window.addEventListener('scroll', updateTimeline, { passive: true });
  window.addEventListener('resize', updateTimeline);
  updateTimeline();
}

// "Apply Now" and "Learn More" fill in the subject
$$('[data-subject]').forEach((link) => {
  link.addEventListener('click', () => { $('#subject').value = link.dataset.subject; });
});

// Contact form
$('#contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const [name, email, phone, subject, message] =
    ['#name', '#email', '#phone', '#subject', '#message'].map((id) => $(id).value.trim());
  const status = $('#status');

  if (!name || !subject || !message) {
    status.textContent = 'Please fill in every field.';
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    status.textContent = 'Please enter a valid email address.';
  } else if (!/^\+?[\d\s-]{7,15}$/.test(phone)) {
    status.textContent = 'Please enter a valid phone number.';
  } else {
    const body = `${message}\n\n${name}\n${email}\n${phone}`;
    window.location.href = 'mailto:info@softology.com.np?subject=' +
      encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    status.textContent = 'Send the message from your email app to finish.';
  }
});

// Certificate check
const result = $('#result');

if (!CERTIFICATE_API) {
  $('#mode').textContent = 'Demo mode: real certificates cannot be checked yet. Try DEMO-VALID.';
}

// Adds one line of text safely to the result box
function addLine(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  result.appendChild(element);
}

$('#verify-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = $('#cid').value.trim().toUpperCase();
  result.textContent = '';

  if (!/^[A-Z0-9-]{4,40}$/.test(id)) {
    addLine('h3', 'Invalid Certificate ID');
    return;
  }

  let record = null;

  if (CERTIFICATE_API) {
    try {
      const response = await fetch(CERTIFICATE_API + encodeURIComponent(id));
      if (response.ok) record = await response.json();
      else if (response.status !== 404) throw new Error('Server error');
    } catch (error) {
      addLine('h3', 'Could not verify. Please try again later.');
      return;
    }
  } else if (id === 'DEMO-VALID') {
    // Sample record for testing only
    record = { studentName: 'Sample Student', courseName: 'Sample Course', duration: '8 weeks', issueDate: '2026-01-01', status: 'valid' };
    addLine('h2', 'SAMPLE: NOT A REAL CERTIFICATE');
  }

  if (!record) {
    addLine('h3', 'Certificate not found');
    return;
  }

  addLine('h3', record.status === 'valid' ? '✔ Valid Certificate' : '✖ Invalid Certificate');
  addLine('p', 'Student Name: ' + record.studentName);
  addLine('p', 'Certificate ID: ' + id);
  addLine('p', 'Course Name: ' + record.courseName);
  addLine('p', 'Training Duration: ' + record.duration);
  addLine('p', 'Issue Date: ' + record.issueDate);
  addLine('p', 'Certificate Status: ' + record.status);
  addLine('p', 'Issuing Organization: Softology');

  const printButton = document.createElement('button');
  printButton.className = 'btn';
  printButton.textContent = 'Print or save as PDF';
  printButton.addEventListener('click', () => window.print());
  result.appendChild(printButton);
});

// Dark and light mode
const themeButton = document.createElement('button');
themeButton.id = 'theme';
themeButton.type = 'button';
document.body.appendChild(themeButton);

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark';
  themeButton.innerHTML = `<i class="fa-solid ${dark ? 'fa-sun' : 'fa-moon'}"></i>`;
  themeButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

let savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (error) {}
setTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem('theme', next); } catch (error) {}
});