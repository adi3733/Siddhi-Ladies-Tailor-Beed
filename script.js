// Siddhi Ladies Tailors - Interactivity Script

document.addEventListener('DOMContentLoaded', () => {

    // 1. Mobile Menu Toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            // Optional: Animate icon
        });
    }

    // 2. Scroll Animations (Intersection Observer)
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible'); // You might need to add this class to CSS if not relying on keyframes directly
                entry.target.style.opacity = '1';
                entry.target.style.animationPlayState = 'running';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-in-section');
    animatedElements.forEach(el => {
        el.style.opacity = '0'; // Ensure hidden initially
        el.style.animationPlayState = 'paused'; // Pause animation until visible
        // Actually, cleaner way: add a class 'is-visible' which has the animation
        observer.observe(el);
    });

    // Better Animation Logic:
    // CSS: .fade-in-section { opacity: 0; transform: translateY(20px); transition: all 0.8s; }
    // CSS: .fade-in-section.visible { opacity: 1; transform: translateY(0); }
    // Let's rely on style injection or existing logic.
    // The CSS has .animate-fade-in { animation: ... }
    // We will just add the class 'animate-fade-in' when in view.

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
                scrollObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in-section').forEach(el => {
        el.classList.remove('animate-fade-in'); // Ensure it's off initially if hardcoded
        scrollObserver.observe(el);
    });


    // 3. Header Scroll Effect
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('shadow-md');
        } else {
            header.classList.remove('shadow-md');
        }
    });



    // 4. Booking Form Logic (Legacy)
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const mobile = document.getElementById('mobile').value;
            const service = document.getElementById('service').value;
            const date = document.getElementById('date').value;
            const message = document.getElementById('message').value;
            handleWhatsAppSubmit(bookingForm, { name, mobile, service, date, message });
        });
    }

    // 5. Contact Form Logic (New Page)
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const mobile = document.getElementById('phone').value;
            const service = document.getElementById('service').value;
            const city = document.getElementById('city').value;
            const message = document.getElementById('message').value;

            // Note: Date is not in this form, so passing empty or current date if needed, 
            // but the handler function below can adapt.
            handleWhatsAppSubmit(contactForm, { name, mobile, service, city, message });
        });
    }

    function handleWhatsAppSubmit(form, data) {
        if (data.mobile.length < 10) {
            alert('Please enter a valid 10-digit mobile number.');
            return;
        }

        const whatsappNumber = '919284129397';
        let text = `*New Inquiry*%0A%0A*Name:* ${data.name}%0A*Phone:* ${data.mobile}%0A*Service:* ${data.service}`;

        if (data.city) text += `%0A*City:* ${data.city}`;
        if (data.date) text += `%0A*Preferred Date:* ${data.date}`;
        if (data.message) text += `%0A*Message:* ${data.message}`;

        const url = `https://wa.me/${whatsappNumber}?text=${text}`;

        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;

        btn.innerHTML = 'Sent!';
        btn.classList.add('bg-green-600', 'text-white'); // ensure text is visible

        setTimeout(() => {
            window.open(url, '_blank');
            form.reset();
            btn.innerHTML = originalText;
            btn.classList.remove('bg-green-600');
        }, 1000);
    }

});
