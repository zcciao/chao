document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = targetSection.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.background = '#fff';
            header.style.backdropFilter = 'none';
        }
    });
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                
                if (entry.target.classList.contains('trait-card')) {
                    const meter = entry.target.querySelector('.meter-fill');
                    if (meter) {
                        meter.style.animation = 'fillMeter 2s ease forwards';
                    }
                }
            }
        });
    }, observerOptions);
    
    const animateElements = document.querySelectorAll('.project-card, .trait-card, .bg-item, .timeline-item');
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // Tab functionality for About Me section
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            // Remove active class from all buttons and panels
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));
            
            // Add active class to clicked button and corresponding panel
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
            
            // Trigger animations for trait meters if traits tab is selected
            if (targetTab === 'traits') {
                setTimeout(() => {
                    const meters = document.querySelectorAll('.meter-fill');
                    meters.forEach(meter => {
                        meter.style.animation = 'none';
                        meter.style.animation = 'fillMeter 2s ease forwards';
                    });
                }, 100);
            }
            
            // Reset pronunciation button if switching away from myname tab
            if (targetTab !== 'myname') {
                const button = document.querySelector('.play-pronunciation');
                if (button) {
                    button.style.pointerEvents = 'auto';
                    button.style.background = 'white';
                    button.style.color = '#162d3d';
                    button.style.animation = 'none';
                    const playIcon = button.querySelector('.play-icon');
                    if (playIcon) playIcon.textContent = '▶️';
                }
            }
        });
    });
    
    // Add hover effects for trait cards
    const traitCards = document.querySelectorAll('.trait-card');
    traitCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const meter = this.querySelector('.meter-fill');
            if (meter) {
                meter.style.transform = 'scaleY(1.2)';
            }
        });
        
        card.addEventListener('mouseleave', function() {
            const meter = this.querySelector('.meter-fill');
            if (meter) {
                meter.style.transform = 'scaleY(1)';
            }
        });
    });
});

// Pronunciation function
function playPronunciation() {
    const button = document.querySelector('.play-pronunciation');
    const playText = button.querySelector('.play-text');
    
    // Disable button during playback
    button.style.pointerEvents = 'none';
    button.style.background = 'linear-gradient(135deg, #162d3d 0%, #1e3a52 100%)';
    button.style.color = 'white';
    button.style.transform = 'translateY(0)';
    if (playText) playText.textContent = 'Playing...';
    
    // Add pulsing animation
    button.style.animation = 'pulse 0.8s infinite';
    
    // Simulate pronunciation playback with visual feedback (exclude English spelling)
    const nameElements = document.querySelectorAll('.chinese, .phonetic');
    nameElements.forEach((element, index) => {
        setTimeout(() => {
            element.style.transform = 'scale(1.15)';
            element.style.color = '#0073e6';
            element.style.fontWeight = 'bold';
            
            setTimeout(() => {
                element.style.transform = 'scale(1)';
                element.style.color = '';
                element.style.fontWeight = '';
            }, 600);
        }, index * 700);
    });
    
    // Reset button after animation
    setTimeout(() => {
        button.style.pointerEvents = 'auto';
        button.style.background = 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 249, 250, 0.9) 100%)';
        button.style.color = '#162d3d';
        button.style.animation = 'none';
        if (playText) playText.textContent = 'Play Pronunciation';
    }, 2500);
    
    // Use Web Speech API with better pronunciation for 智超
    if ('speechSynthesis' in window) {
        // Get available voices
        const getVoices = () => {
            return new Promise((resolve) => {
                let voices = speechSynthesis.getVoices();
                if (voices.length) {
                    resolve(voices);
                } else {
                    speechSynthesis.onvoiceschanged = () => {
                        voices = speechSynthesis.getVoices();
                        resolve(voices);
                    };
                }
            });
        };
        
        getVoices().then(voices => {
            // Look for Chinese voices
            const chineseVoice = voices.find(voice => 
                voice.lang.includes('zh') || 
                voice.name.includes('Chinese') ||
                voice.name.includes('Mandarin') ||
                voice.name.includes('中文')
            );
            
            // Create utterance with Chinese characters
            const utterance = new SpeechSynthesisUtterance('智超');
            utterance.rate = 0.6;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            
            if (chineseVoice) {
                utterance.voice = chineseVoice;
                utterance.lang = chineseVoice.lang;
                console.log('Using Chinese voice:', chineseVoice.name);
            } else {
                // Fallback to Chinese language code
                utterance.lang = 'zh-CN';
                console.log('Using zh-CN language code');
            }
            
            // Speak the name (Chinese characters only)
            speechSynthesis.speak(utterance);
        });
    }
}