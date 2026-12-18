/**
 * azertt — Site Configuration
 * Edit the values below to connect your live Discord presence, contact form, and background edit.
 */
window.AZERTT_CONFIG = {
  // Brand & metadata
  displayName: 'azertt',
  handle: 'itsazertt',

  // Background edit media
  // Tip: Drop your looping .gif, animated .webp, or .mp4 into ./assets/ and set the path here.
  // Supported types: 'image' (for .gif / .webp / .png) or 'video' (for .mp4 / .webm)
  background: {
    type: 'video',
    src: './assets/bg-edit.mp4',
    poster: './assets/bg-edit.webp',
  },

  // Live Discord Presence Card (guns.lol style via Lanyard API)
  // 1. Join the Lanyard Discord server once: https://discord.gg/lanyard
  // 2. Enable Developer Mode in Discord -> right-click your profile -> Copy User ID
  // 3. Paste your numeric Discord User ID below (e.g. '123456789012345678')
  discord: {
    userId: '277124033190035457',
    fallbackUsername: 'azertt',
    fallbackDisplayName: 'azertt',
    fallbackBio: 'edits & visuals',
    fallbackAvatar: './assets/az-logo.png',
    serverInvite: 'https://discord.gg/KT9h6xjeek',
  },

  // Social Links
  socials: [
    {
      id: 'tiktok',
      name: 'TikTok',
      handle: '@itsazertt',
      url: 'https://www.tiktok.com/@itsazertt',
    },
    {
      id: 'twitch',
      name: 'Twitch',
      handle: 'itsazertt',
      url: 'https://www.twitch.tv/itsazertt',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      handle: '@notazertt',
      url: 'https://www.youtube.com/@notazertt',
    },
    {
      id: 'x',
      name: 'X',
      handle: '@itsazertt',
      url: 'https://x.com/itsazertt',
    },
    {
      id: 'discord',
      name: 'Discord Server',
      handle: 'discord.gg/KT9h6xjeek',
      url: 'https://discord.gg/KT9h6xjeek',
    },
  ],

  // Contact Form Delivery
  // Option A (Easiest, free): Set mode to 'web3forms' and paste your free key from https://web3forms.com
  //   -> Visitors fill in their email; submissions go straight to your inbox with Reply-To set to their email.
  // Option B (Custom domain via Cloudflare Pages Function + Resend): Set mode to 'cloudflare'
  //   -> Uses /api/contact (see functions/api/contact.js) with RESEND_API_KEY & CONTACT_TO_EMAIL in Cloudflare Pages env vars.
  // Fallback: If no key is set yet, submitting opens the visitor's mail client to fallbackEmail.
  contact: {
    mode: 'web3forms',
    web3formsAccessKey: '60af739c-e5f7-42f2-8677-e8a4530b31bb',
    cloudflareEndpoint: '/api/contact',
    fallbackEmail: '',
  },

  // Featured WIP Edit (opens in retro Microsoft Video Player when clicking the [az] logo)
  featuredEdit: {
    title: 'current edit im working on',
    filename: 'if_the_world_was_ending_test_2.mp4',
    src: './assets/current-edit.mp4',
    defaultVolume: 0.75,
  },

  // Projects Showcase (scroll down on home view)
  projects: [
    {
      title: 'lostaversionofme',
      filename: 'lostaversionofme.mp4',
      src: './assets/projects/project-7.mp4',
      thumb: './assets/projects/project-7.jpg',
    },
    {
      title: 'emperor',
      filename: 'emperor.mp4',
      src: './assets/projects/project-1.mp4?v=2',
      thumb: './assets/projects/project-1.jpg?v=2',
    },
    {
      title: 'dollarbilldreaming',
      filename: 'dollarbilldreaming.mp4',
      src: './assets/projects/project-2.mp4',
      thumb: './assets/projects/project-2.jpg',
    },
    {
      title: 'iwonder',
      filename: 'iwonder.mp4',
      src: './assets/projects/project-3.mp4',
      thumb: './assets/projects/project-3.jpg',
    },
    {
      title: 'gummybear',
      filename: 'gummybear.mp4',
      src: './assets/projects/project-4.mp4',
      thumb: './assets/projects/project-4.jpg',
    },
    {
      title: 'wecangoup',
      filename: 'wecangoup.mp4',
      src: './assets/projects/project-5.mp4',
      thumb: './assets/projects/project-5.jpg',
    },
    {
      title: 'haveyounoheart',
      filename: 'haveyounoheart.mp4',
      src: './assets/projects/project-6.mp4',
      thumb: './assets/projects/project-6.jpg',
    },
  ],

  // Website Playlist (bottom-left Now Playing player)
  music: {
    defaultVolume: 0.2,
    shuffleOnLoad: true,
    tracks: [
      { title: 'Heart to Heart', artist: 'My Last Words', src: './assets/music/heart-to-heart.mp3' },
      { title: 'Intro To Obsession', artist: 'GunsLikeGirls', src: './assets/music/intro-to-obsession.mp3' },
      { title: 'Love Gift', artist: 'Downtown Singapore', src: './assets/music/love-gift.mp3' },
      { title: 'Love On The Catwalk', artist: 'Her Words Kill', src: './assets/music/love-on-the-catwalk.mp3' },
      { title: 'Perfect', artist: 'Dance Gavin Dance', src: './assets/music/perfect.mp3' },
      { title: 'Pueblo Cicada', artist: 'Lower Definition', src: './assets/music/pueblo-cicada.mp3' },
      { title: 'Recognize The Fall', artist: 'Ghost Runner On Third', src: './assets/music/recognize-the-fall.mp3' },
      { title: 'Short Ride', artist: 'Sans Seraph', src: './assets/music/short-ride.mp3' },
      { title: 'Shotgun Falls', artist: 'Novemberkills', src: './assets/music/shotgun-falls.mp3' },
      { title: 'Theatre of Robots', artist: 'Lovehatehero', src: './assets/music/theatre-of-robots.mp3' },
    ],
  },
};
