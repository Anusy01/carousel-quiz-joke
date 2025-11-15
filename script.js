const menuButtons = document.querySelectorAll('.menu-btn');
const sections = Array.from(document.querySelectorAll('section.section'));
menuButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    sections.forEach(sec => {
      sec.style.display = (sec.id === target) ? "block" : "none";
    });
    const el = document.getElementById(target);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    menuButtons.forEach(b => b.classList.toggle('active', b === btn));
  });
});
document.addEventListener('DOMContentLoaded', () => {
  initMultiCarousels();
  initAllQuizzes();   
  initJokeFetcher();
});

function initMultiCarousels() {
  const carousels = document.querySelectorAll('.carousel');
  carousels.forEach((carousel, cIndex) => {
    const track = carousel.querySelector('.carousel-track');
    const prevBtn = carousel.querySelector('.prev');
    const nextBtn = carousel.querySelector('.next');
    const dotsContainer = carousel.parentElement ? carousel.parentElement.querySelector('.carousel-dots') : null;

    if (!track) return;
    const imgs = Array.from(track.querySelectorAll('img'));
    const settlePromises = imgs.map(img => new Promise(resolve => {
      if (img.complete) {
        resolve({ img, ok: img.naturalWidth > 0 });
      } else {
        img.addEventListener('load', () => resolve({ img, ok: true }));
        img.addEventListener('error', () => resolve({ img, ok: false }));
      }
    }));

    Promise.all(settlePromises).then(results => {
      const validImgs = results.filter(r => r.ok).map(r => r.img);
      results.filter(r => !r.ok).forEach(r => {
        if (r.img && r.img.parentElement) {
          r.img.parentElement.removeChild(r.img);
          console.warn('Removed broken image from carousel:', r.img.src);
        }
      });

      if (validImgs.length === 0) {
        carousel.style.display = 'none';
        console.warn('Carousel hidden (no valid images).');
        return;
      }
      track.style.transition = 'transform .5s ease';
      let currentIndex = 0;
      if (dotsContainer) {
        dotsContainer.innerHTML = '';
        validImgs.forEach((_, i) => {
          const d = document.createElement('button');
          if (i === 0) d.classList.add('active');
          d.addEventListener('click', () => {
            currentIndex = i;
            update();
            resetAuto();
          });
          dotsContainer.appendChild(d);
        });
      } else {
        console.warn('No .carousel-dots container found for carousel index', cIndex);
      }
      const dots = dotsContainer ? Array.from(dotsContainer.children) : [];

      function update() {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
      }
      if (prevBtn) {
        prevBtn.onclick = () => { currentIndex = (currentIndex - 1 + validImgs.length) % validImgs.length; update(); resetAuto(); };
      }
      if (nextBtn) {
        nextBtn.onclick = () => { currentIndex = (currentIndex + 1) % validImgs.length; update(); resetAuto(); };
      }
      let autoId = null;
      function startAuto() {
        clearInterval(autoId);
        autoId = setInterval(() => {
          currentIndex = (currentIndex + 1) % validImgs.length;
          update();
        }, 3500);
      }
      function resetAuto() {
        clearInterval(autoId);
        startAuto();
      }
      carousel.addEventListener('mouseenter', () => clearInterval(autoId));
      carousel.addEventListener('mouseleave', () => startAuto());
      update();
      startAuto();
      console.log(`Carousel #${cIndex} initialized with ${validImgs.length} slides.`);
    }).catch(err => {
      console.error('Error initializing carousel:', err);
    });
  });
}

function initAllQuizzes() {
  const quizzes = {
    'quiz-html': [
      { q: "Which HTML element is used for the largest heading?", options: ["<h6>", "<h3>", "<h1>", "<head>"], answer: 2 },
      { q: "Which attribute is used to link a stylesheet?", options: ["src", "href", "link", "rel"], answer: 1 },
      { q: "Which tag creates a paragraph?", options: ["<p>", "<div>", "<span>", "<section>"], answer: 0 },
      { q: "Which HTML tag is used for an unordered list?", options: ["<ol>", "<ul>", "<li>", "<u>"], answer: 1 },
      { q: "Which tag is used for inserting an image?", options: ["<image>", "<img>", "<pic>", "<src>"], answer: 1 },
      { q: "Which attribute defines alternative text for an image?", options: ["title", "alt", "name", "caption"], answer: 1 }
    ],
    'quiz-java': [
      { q: "Which keyword is used to define a class in Java?", options: ["class", "def", "object", "struct"], answer: 0 },
      { q: "Which method is the entry point of a Java application?", options: ["main()", "start()", "init()", "run()"], answer: 0 },
      { q: "Which keyword is used to create an object?", options: ["new", "create", "make", "construct"], answer: 0 },
      { q: "Java is a ____ language.", options: ["Compiled", "Interpreted", "Both", "None"], answer: 2 },
      { q: "Which symbol is used for single-line comments?", options: ["/* */", "//", "<!-- -->", "**"], answer: 1 },
      { q: "Which data type is used for decimal values?", options: ["int", "double", "char", "boolean"], answer: 1 }
    ],
    'quiz-css': [
      { q: "Which property changes text color in CSS?", options: ["color", "font-color", "text-color", "fg"], answer: 0 },
      { q: "Which display value hides an element but keeps layout?", options: ["none", "block", "visibility:hidden", "inline"], answer: 2 },
      { q: "How do you select elements with class 'card'?", options: [".card", "#card", "card", "element(card)"], answer: 0 },
      { q: "Which property changes background color?", options: ["background", "bg", "color", "background-color"], answer: 3 },
      { q: "Which CSS position value is default?", options: ["absolute", "relative", "static", "fixed"], answer: 2 },
      { q: "Which unit is relative to the root element?", options: ["px", "em", "cm", "rem"], answer: 3 }
    ],
    'quiz-react': [
      { q: "What is the command to create a new React project?", options: ["npx create-react-app myApp", "npm new react-app", "npm create react", "react-init myApp"], answer: 0 },
      { q: "Which hook is used to manage state in functional components?", options: ["useEffect()", "useContext()", "useState()", "useReducer()"], answer: 2 },
      { q: "JSX stands for?", options: ["JavaScript XML", "JSON XML", "Java Syntax Extension", "JavaScript Extension"], answer: 0 },
      { q: "Which hook runs after every render by default?", options: ["useState()", "useEffect()", "useRef()", "useMemo()"], answer: 1 },
      { q: "React uses which concept for fast UI updates?", options: ["Real DOM", "Shadow DOM", "Virtual DOM", "Fiber DOM"], answer: 2 },
      { q: "React is primarily used for?", options: ["Database management", "Styling websites", "Building UI components", "Web servers"], answer: 2 }
    ],
    'quiz-node': [
      { q: "Node.js is built on which JavaScript engine?", options: ["SpiderMonkey", "V8", "Chakra", "Rhino"], answer: 1 },
      { q: "Which module is used to create a web server in Node.js?", options: ["http", "url", "fs", "path"], answer: 0 },
      { q: "Which keyword is used to import modules in Node.js?", options: ["import", "include", "require()", "using"], answer: 2 },
      { q: "Which of the following is NOT a Node.js core module?", options: ["fs", "http", "events", "express"], answer: 3 },
      { q: "Node.js handles requests using?", options: ["Multi-threading", "Single-threaded event loop", "Parallel threads", "Thread pool"], answer: 1 },
      { q: "Which method reads a file asynchronously?", options: ["fs.read()", "fs.readFile()", "fs.openFile()", "fs.get()"], answer: 1 }
    ],
    'quiz-mongo': [
      { q: "MongoDB stores data in the form of:", options: ["Tables", "Graphs", "Documents", "Columns"], answer: 2 },
      { q: "Which command is used to show all databases?", options: ["SHOW DB", "db.list()", "show dbs", "db.showAll()"], answer: 2 },
      { q: "Which data format does MongoDB use internally?", options: ["XML", "YAML", "BSON", "CSV"], answer: 2 },
      { q: "Which method inserts one document in MongoDB?", options: ["insertOne()", "insert()", "addOne()", "push()"], answer: 0 },
      { q: "Which operator is used for greater-than filtering?", options: ["$gt", "$lt", "$gte", "$more"], answer: 0 },
      { q: "Which method updates one document in MongoDB?", options: ["update()", "updateOne()", "modify()", "changeOne()"], answer: 1 }
    ],
  };
  const boxes = document.querySelectorAll('.quiz-box');
  boxes.forEach(box => {
    const boxId = box.id;                  
    const data = quizzes[boxId];           
    if (!data) {
      console.warn('No quiz data for', boxId);
      return;
    }
    const questionEl = box.querySelector('.question');
    const answersEl = box.querySelector('.answers');
    const nextBtn = box.querySelector('.next-btn');
    const scoreEl = box.querySelector('.score');
    let current = 0;
    let score = 0;
    function render() {
      const item = data[current];
      questionEl.textContent = `Q${current + 1}. ${item.q}`;
      answersEl.innerHTML = '';
      item.options.forEach((opt, i) => {
        const div = document.createElement('div');
        div.className = 'answer';
        div.tabIndex = 0;
        div.textContent = opt;
        div.dataset.index = i;
        div.addEventListener('click', () => select(div));
        div.addEventListener('keydown', (e) => { if (e.key === 'Enter') select(div); });
        answersEl.appendChild(div);
      });
      nextBtn.disabled = true;
      scoreEl.classList.add('hidden');
      nextBtn.style.display = ''; 
    }
    function select(el) {
      Array.from(answersEl.children).forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
      nextBtn.disabled = false;
    }
    nextBtn.addEventListener('click', () => {
      const sel = answersEl.querySelector('.selected');
      if (!sel) return;
      const chosen = Number(sel.dataset.index);
      if (chosen === data[current].answer) score++;
      current++;
      if (current < data.length) {
        render();
      } else {
        showScore();
      }
    });
    function showScore() {
      questionEl.textContent = 'Quiz completed!';
      answersEl.innerHTML = '';
      scoreEl.classList.remove('hidden');
      scoreEl.textContent = `Your score: ${score} / ${data.length}`;
      nextBtn.style.display = 'none';
    }
    render();
  });
}

function initJokeFetcher(){
  const jokeBtn = document.getElementById('fetch-joke');
  const jokeBox = document.getElementById('joke');
  if (!jokeBtn || !jokeBox) return;
  jokeBtn.addEventListener('click', async () => {
    jokeBox.textContent = 'Fetching...';
    try{
      const res = await fetch('https://official-joke-api.appspot.com/random_joke');
      if(!res.ok) throw new Error('Network response was not ok');
      const data = await res.json();
      jokeBox.innerHTML = `<strong>${escapeHtml(data.setup)}</strong><p>${escapeHtml(data.punchline)}</p>`;
    }catch(err){
      jokeBox.textContent = 'Could not fetch a joke right now. Try again later.';
      console.error(err);
    }
  });
  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
}
