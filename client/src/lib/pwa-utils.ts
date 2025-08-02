let deferredPrompt: any = null;

export function initializePWA() {
  // Listen for the beforeinstallprompt event
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Save the event so it can be triggered later
    deferredPrompt = e;
    // Show the install prompt
    showInstallPrompt();
  });

  // Listen for the app installed event
  window.addEventListener('appinstalled', () => {
    console.log('PWA was installed');
    hideInstallPrompt();
  });

  // Check if the app is already installed
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
    console.log('App is running in standalone mode');
  }

  // Register service worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration);
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError);
        });
    });
  }
}

export function showInstallPrompt() {
  // Check if the install prompt should be shown
  const dismissed = localStorage.getItem('pwa-install-dismissed');
  const installed = localStorage.getItem('pwa-installed');
  
  if (dismissed || installed || !deferredPrompt) {
    return;
  }

  // Create and show the install prompt
  const prompt = document.createElement('div');
  prompt.id = 'installPrompt';
  prompt.className = 'fixed bottom-4 left-4 right-4 max-w-md mx-auto bg-white border border-gray-200 rounded-lg p-4 material-shadow-lg z-50';
  
  prompt.innerHTML = `
    <div class="flex items-start space-x-3">
      <div class="w-12 h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
        <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
        </svg>
      </div>
      <div class="flex-1">
        <h3 class="font-medium text-gray-900 mb-1">Install App</h3>
        <p class="text-sm text-gray-600 mb-3">Add this app to your home screen for quick access while in the field.</p>
        <div class="flex space-x-2">
          <button id="installBtn" class="bg-primary text-white px-3 py-1 rounded text-sm font-medium">Install</button>
          <button id="dismissBtn" class="text-gray-600 px-3 py-1 rounded text-sm">Not now</button>
        </div>
      </div>
      <button id="closeBtn" class="text-gray-400 hover:text-gray-600">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    </div>
  `;

  document.body.appendChild(prompt);

  // Add event listeners
  const installBtn = prompt.querySelector('#installBtn');
  const dismissBtn = prompt.querySelector('#dismissBtn');
  const closeBtn = prompt.querySelector('#closeBtn');

  installBtn?.addEventListener('click', installApp);
  dismissBtn?.addEventListener('click', dismissInstall);
  closeBtn?.addEventListener('click', dismissInstall);
}

export function hideInstallPrompt() {
  const prompt = document.getElementById('installPrompt');
  if (prompt) {
    prompt.remove();
  }
}

export function installApp() {
  if (!deferredPrompt) {
    return;
  }

  // Show the install prompt
  deferredPrompt.prompt();

  // Wait for the user to respond to the prompt
  deferredPrompt.userChoice.then((choiceResult: any) => {
    if (choiceResult.outcome === 'accepted') {
      console.log('User accepted the install prompt');
      localStorage.setItem('pwa-installed', 'true');
    } else {
      console.log('User dismissed the install prompt');
      localStorage.setItem('pwa-install-dismissed', Date.now().toString());
    }
    deferredPrompt = null;
    hideInstallPrompt();
  });
}

export function dismissInstall() {
  localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  hideInstallPrompt();
}

// Check if the app should show the install prompt again (after 7 days)
export function shouldShowInstallPrompt(): boolean {
  const dismissed = localStorage.getItem('pwa-install-dismissed');
  const installed = localStorage.getItem('pwa-installed');
  
  if (installed) {
    return false;
  }

  if (!dismissed) {
    return true;
  }

  const dismissedTime = parseInt(dismissed);
  const weekInMs = 7 * 24 * 60 * 60 * 1000;
  
  return Date.now() - dismissedTime > weekInMs;
}

// Initialize PWA when the module loads
if (typeof window !== 'undefined') {
  initializePWA();
}
