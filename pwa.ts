
// Global PWA Event Handler
// Captures the event immediately when it fires, before React mounts.

let deferredPrompt: any = null;

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt = e;
    console.log('✅ PWA Install Prompt Captured Globally');
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    console.log('✅ PWA Installed');
  });
}

export const getPwaPrompt = () => deferredPrompt;

export const promptInstall = async (): Promise<boolean> => {
  if (!deferredPrompt) return false;
  
  // Show the install prompt
  deferredPrompt.prompt();
  
  // Wait for the user to respond to the prompt
  const { outcome } = await deferredPrompt.userChoice;
  console.log(`User response to install prompt: ${outcome}`);
  
  // We've used the prompt, and can't use it again, throw it away
  deferredPrompt = null;
  
  return outcome === 'accepted';
};
