document.addEventListener("DOMContentLoaded", () => {
    // 1. Cargar Menú y Footer (Común a todas las páginas)
    loadComponents();
    
    // 2. Detectar en qué página estamos
    const path = window.location.pathname;
    const page = path.split("/").pop(); // Obtiene "index.html", "research.html", etc.

    // 3. Router: Cargar datos según la página
    
    // --- HOME ---
    if (page === "" || page === "index.html" || page === "home") {
        loadData(['personal_info']);
        loadCarousel(); // <--- Carga el carrusel solo aquí
    } 
    // --- RESEARCH ---
    else if (path.includes("research")) {
        loadData(['research_interests', 'publications']);
    } 
    // --- CONTACT ---
    else if (path.includes("contact")) {
        loadData(['personal_info', 'links']);
    } 
    // --- TEACHING (Historial) ---
    else if (path.includes("teaching")) {
        loadData(['teaching_history']);
    }

    // --- SUBDIRECTORIOS (Cursos específicos) ---
    if (path.includes("/courses/")) {
        // Si estamos en la página de Geometría Analítica
        if (page.includes("geometria-analitica")) {
            loadCourseDataPT("ga_2025");
        }
    }
});

/* =========================================
   FUNCIÓN 1: CARGAR COMPONENTES (NAV/FOOTER)
   ========================================= */
function loadComponents() {
    // Detectar si estamos en una subcarpeta para ajustar la ruta de carga
    const isSubDir = window.location.pathname.includes("/courses/");
    const basePath = isSubDir ? "../" : "";

    // Cargar Menú
    fetch(basePath + 'nav.html')
        .then(res => {
            if (!res.ok) throw new Error("No se pudo cargar nav.html");
            return res.text();
        })
        .then(html => {
            document.getElementById("nav-placeholder").innerHTML = html;
            highlightActiveLink();
            if (isSubDir) adjustRelativePaths(); // Corregir links si estamos en courses/
        })
        .catch(err => console.error(err));

    // Cargar Footer
    fetch(basePath + 'footer.html')
        .then(res => res.text())
        .then(html => {
            document.getElementById("footer-placeholder").innerHTML = html;
        });
}

/* =========================================
   FUNCIÓN 2: CARGAR CARRUSEL (SWIPER)
   ========================================= */
function loadCarousel() {
    fetch('data.json')
        .then(res => res.json())
        .then(data => {
            const wrapper = document.getElementById('swiper-wrapper');
            // Si no existe el contenedor o no hay datos, salimos
            if(!wrapper || !data.carousel) return;

            // Generar los slides
            wrapper.innerHTML = data.carousel.map(slide => `
                <div class="swiper-slide">
                    <img src="${slide.image}" alt="${slide.caption}">
                </div>
            `).join('');

            // Inicializar la librería Swiper
            // (Asegúrate de tener los scripts de Swiper en index.html)
            new Swiper(".mySwiper", {
                loop: true,
                autoplay: {
                    delay: 3500, // Cambia cada 3.5 segundos
                    disableOnInteraction: false,
                },
                pagination: {
                    el: ".swiper-pagination",
                    clickable: true,
                },
                navigation: {
                    nextEl: ".swiper-button-next",
                    prevEl: ".swiper-button-prev",
                },
            });
        })
        .catch(err => console.error("Error cargando carrusel:", err));
}

/* =========================================
   FUNCIÓN 3: CARGAR DATOS GENERALES (JSON)
   ========================================= */
function loadData(sections) {
    // Ajustar ruta del JSON si estamos en subcarpeta
    const isSubDir = window.location.pathname.includes("/courses/");
    const jsonPath = isSubDir ? "../data.json" : "data.json";

    fetch(jsonPath)
        .then(res => res.json())
        .then(data => {
            
            // --- SECCIÓN: HOME & CONTACTO (Info Personal) ---
            if (sections.includes('personal_info')) {
                const info = data.personal_info;
                
                // Bio (Home)
                const bioEl = document.getElementById('bio-text');
                if (bioEl) {
                    bioEl.innerHTML = info.bio_paragraphs.map(p => `<p>${p}</p>`).join('');
                }
                
                // Imagen de Perfil (Si no hay carrusel o como fallback)
                const imgEl = document.getElementById('profile-img');
                if (imgEl && info.profile_image) {
                    imgEl.src = isSubDir ? "../" + info.profile_image : info.profile_image;
                }

                // Datos de Contacto (Contact Page)
                if(document.getElementById('c-address')) document.getElementById('c-address').textContent = info.address;
                
                if(document.getElementById('c-email1')) {
                    const email1 = document.getElementById('c-email1');
                    email1.textContent = info.email_puc;
                    email1.href = "mailto:" + info.email_puc;
                }
                
                if(document.getElementById('c-email2')) {
                    const email2 = document.getElementById('c-email2');
                    email2.textContent = info.email_uni;
                    email2.href = "mailto:" + info.email_uni;
                }
            }

            // --- SECCIÓN: RESEARCH ---
            if (sections.includes('research_interests')) {
                const list = document.getElementById('interests-list');
                if(list && data.research_interests) {
                    list.innerHTML = data.research_interests.map(i => `<li>${i}</li>`).join('');
                }
            }
            if (sections.includes('publications')) {
                const list = document.getElementById('pub-list');
                if(list && data.publications) {
                    list.innerHTML = data.publications.map(p => `
                        <li>
                            <span style="font-size: 1.1em; font-weight: bold; color: #003366;">${p.title}</span><br>
                            ${p.authors}. <span style="font-style:italic">${p.journal}</span> (${p.year}).
                            ${p.link && p.link !== "#" ? ` <a href="${p.link}" target="_blank">[Link/DOI]</a>` : ''}
                        </li>
                    `).join('');
                }
            }

            // --- SECCIÓN: TEACHING (Historial) ---
            if (sections.includes('teaching_history')) {
                const list = document.getElementById('teaching-history');
                if(list && data.teaching_history) {
                    list.innerHTML = data.teaching_history.map(t => `
                        <li><span class="course-year">${t.year}</span> ${t.courses.join(", ")}</li>
                    `).join('');
                }
            }

            // --- SECCIÓN: LINKS (Contact) ---
            if (sections.includes('links')) {
                 const orcidLink = document.getElementById('link-orcid');
                 if(orcidLink && data.links.orcid) orcidLink.href = data.links.orcid;
                 
                 const lattesLink = document.getElementById('link-lattes');
                 if(lattesLink && data.links.lattes) lattesLink.href = data.links.lattes;
            }
        })
        .catch(err => console.error("Error cargando data.json:", err));
}

/* =========================================
   FUNCIÓN 4: CARGAR DATOS CURSO (PT)
   ========================================= */
function loadCourseDataPT(courseId) {
    // Siempre asumimos que estamos en /courses/, así que buscamos ../data.json
    fetch('../data.json')
        .then(res => res.json())
        .then(data => {
            const course = data.course_pages_pt[courseId];
            if(!course) {
                console.error("Curso no encontrado en JSON:", courseId);
                return;
            }

            // Inyectar Textos Básicos
            document.getElementById('c-title').textContent = course.course_name;
            document.getElementById('c-info').innerHTML = `<strong>Semestre:</strong> ${course.semester} <br> <strong>Horário:</strong> ${course.schedule}`;
            document.getElementById('c-ementa').textContent = course.ementa;

            // Inyectar Bibliografía
            const bib = document.getElementById('c-bib');
            if(bib) bib.innerHTML = course.bibliography.map(b => `<li>${b}</li>`).join('');

            // Inyectar Exámenes
            const exams = document.getElementById('c-exams');
            if(exams) exams.innerHTML = course.evaluation_dates.map(e => `<li><strong>${e.date}:</strong> ${e.description}</li>`).join('');

            // Inyectar Notas de Aula (PDFs)
            const notes = document.getElementById('c-notes');
            if(notes) {
                notes.innerHTML = course.lecture_notes.map(n => `
                    <li>
                        <a href="../${n.file}" target="_blank">📄 ${n.title}</a> 
                        <span style="font-size:0.9em; color:#666; margin-left:10px;">(${n.date})</span>
                    </li>
                `).join('');
            }
        })
        .catch(err => console.error("Error cargando curso:", err));
}

/* =========================================
   UTILIDADES
   ========================================= */

// Resalta la página actual en el menú
function highlightActiveLink() {
    const path = window.location.pathname;
    const page = path.split("/").pop() || "index.html";
    
    const links = document.querySelectorAll('nav ul li a');
    links.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        
        if (href === page) {
            link.classList.add('active');
        } else if (page === "index.html" && (href === "./" || href === "")) {
             link.classList.add('active');
        }
    });
}

// Corrige los enlaces del menú cuando estamos dentro de /courses/
function adjustRelativePaths() {
    // Selecciona los enlaces del menú y el logo
    const links = document.querySelectorAll('#nav-placeholder a, .logo a');
    
    links.forEach(l => {
        const href = l.getAttribute('href');
        // Si el link es interno (no http, no #, no mailto), agregar "../"
        if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto')) {
            l.setAttribute('href', '../' + href);
        }
    });
}