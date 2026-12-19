export interface SocialLinkItem {
  id: 'spotify' | 'instagram' | 'youtube' | 'facebook' | 'gmail';
  label: string;
  handle: string;
  url: string;
  actionLabel: string;
}

export interface MusicRelease {
  id: string;
  title: string;
  genre: 'Future Bass' | 'Atmospheric' | 'Hardstyle' | 'Cinematic EDM';
  year: string;
  duration: string;
  platformSummary: string;
  spotifyUrl: string;
  youtubeUrl: string;
  artworkUrl: string;
  notes: string;
}

export interface YouTubeHighlight {
  id: string;
  title: string;
  format: string;
  duration: string;
  summary: string;
  videoUrl: string;
  thumbnailUrl: string;
}

export interface DevelopedAppSlot {
  id: string;
  slotNumber: string;
  appName: string;
  websiteUrl: string;
  downloadUrl?: string;
  description: string;
  category: string;
  isPopulated: boolean;
  /** Highlights a newly added app with a "New Added" badge. */
  isNew?: boolean;
  tagline?: string;
  about?: string[];
  highlights?: Array<{title: string; detail: string}>;
  appInfo?: Array<{label: string; value: string}>;
  designNote?: string;
  installationSteps?: string[];
  updatesNote?: string;
  projectStatus?: string;
  disclaimer?: string;
  features?: Array<{title: string; summary: string; points: string[]}>;
  privacyNote?: string;
  privacyExcluded?: string[];
  legalAndSupport?: {
    intro: string;
    items: Array<{title: string; detail: string}>;
  };
}

export interface ArtistPortfolioData {
  name: string;
  roleLine: string;
  headline: string;
  subheadline: string;
  visionQuote: string;
  heroImageUrl: string;
  metrics: Array<{
    value: string;
    label: string;
  }>;
  bioParagraphs: string[];
  genres: string[];
  influences: string[];
  socialLinks: SocialLinkItem[];
  releases: MusicRelease[];
  youtubeChannel: {
    channelName: string;
    handle: string;
    featuredUrl: string;
    channelUrl: string;
    bannerUrl: string;
    description: string;
    highlights: YouTubeHighlight[];
  };
  developedApps: DevelopedAppSlot[];
}

export const PORTFOLIO_DATA: ArtistPortfolioData = {
  name: 'Videsh Karmakar',
  roleLine: 'Bedroom Producer · Futuristic EDM',
  headline: 'Beyond The Music — A Vision of the Future',
  subheadline:
    'Creating emotionally driven, high-energy electronic music and independent software from a focused bedroom studio.',
  visionQuote: '“Beyond The Music” — A Vision of the Future',
  heroImageUrl: 'https://cdn.phototourl.com/member/2026-11-17-5a49e987-e682-44a4-be07-82fb958b4929.png',
  metrics: [
    {value: '8+ Years', label: 'Electronic Production'},
    {value: '6 Genres', label: 'Future Bass to Hardstyle'},
    {value: 'Global', label: 'Spotify & Major Platforms'},
    {value: 'Independent', label: 'Sound Design & Apps'},
  ],
  bioParagraphs: [
    'Videsh Karmakar is a bedroom electronic music producer creating emotionally driven, high-energy electronic music for the future. With over 8 years of experience, he blends cinematic atmospheres, uplifting melodies, heavy drops, and modern sound design to craft music that connects emotion with energy.',
    'Inspired by global artists like Marshmello, San Holo, Illenium, Hardwell, Martin Garrix, Alan Walker, David Guetta, and Nicky Romero, his sound spans Future Bass, Progressive House, Festival EDM, Hardstyle, Dubstep, and Lo-Fi, delivering a dynamic and futuristic listening experience.',
    'Driven by passion, consistency, and innovation, Videsh aims to push boundaries and create Next-Generation Electronic Music that feels immersive, hopeful, and ahead of its time. Available on YouTube, Spotify, and all major streaming platforms.',
  ],
  genres: [
    'Future Bass',
    'Progressive House',
    'Festival EDM',
    'Hardstyle',
    'Dubstep',
    'Lo-Fi',
  ],
  influences: [
    'Marshmello',
    'San Holo',
    'Illenium',
    'Hardwell',
    'Martin Garrix',
    'Alan Walker',
    'David Guetta',
    'Nicky Romero',
  ],
  socialLinks: [
    {
      id: 'spotify',
      label: 'Spotify',
      handle: 'Videsh Karmakar',
      url: 'https://open.spotify.com/artist/2eJEzi0mzJB60zVJf0OjWP',
      actionLabel: 'Open Artist Profile',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      handle: '@videshkarmakar2000',
      url: 'https://www.youtube.com/@videshkarmakar2000',
      actionLabel: 'Visit Channel',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@code.red_videsh',
      url: 'https://www.instagram.com/code.red_videsh/',
      actionLabel: 'Follow Updates',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      handle: 'gfx.videsh',
      url: 'https://www.facebook.com/gfx.videsh',
      actionLabel: 'Connect Page',
    },
    {
      id: 'gmail',
      label: 'Gmail',
      handle: 'videshkarmakar@gmail.com',
      url: 'mailto:videshkarmakar@gmail.com',
      actionLabel: 'Send Email',
    },
  ],
  releases: [
    {
      id: 'chok-vanga',
      title: 'Chok Vanga',
      genre: 'Future Bass',
      year: '2024',
      duration: '03:28',
      platformSummary: 'Spotify · YouTube · Streaming',
      spotifyUrl: 'https://open.spotify.com/artist/2eJEzi0mzJB60zVJf0OjWP',
      youtubeUrl: 'https://www.youtube.com/@videshkarmakar2000',
      artworkUrl: '/src/assets/images/release_chok_vanga_1794801498867.jpg',
      notes:
        'Emotionally layered synth chords paired with wide future bass textures and crisp modern percussion.',
    },
    {
      id: 'mayabono-biharini',
      title: 'Mayabono Biharini',
      genre: 'Atmospheric',
      year: '2024',
      duration: '03:45',
      platformSummary: 'Spotify · Apple Music · Streaming',
      spotifyUrl: 'https://open.spotify.com/artist/2eJEzi0mzJB60zVJf0OjWP',
      youtubeUrl: 'https://www.youtube.com/@videshkarmakar2000',
      artworkUrl: '/src/assets/images/release_mayabono_biharini_1794801498792.jpg',
      notes:
        'A serene melodic reinterpretation bridging nostalgic phrasing with cinematic atmospheric pads.',
    },
    {
      id: 'hardstyle-nation',
      title: 'Hardstyle Nation',
      genre: 'Hardstyle',
      year: '2025',
      duration: '03:16',
      platformSummary: 'YouTube · Spotify · Festival EDM',
      spotifyUrl: 'https://open.spotify.com/artist/2eJEzi0mzJB60zVJf0OjWP',
      youtubeUrl: 'https://www.youtube.com/@videshkarmakar2000/featured',
      artworkUrl: '/src/assets/images/release_hardstyle_nation_1794801498867.jpg',
      notes:
        'High-energy festival drive anchored by punchy reverse basslines, euphoric lead stacks, and intense risers.',
    },
    {
      id: 'chupi-yaadein',
      title: 'Chupi Yaadein',
      genre: 'Future Bass',
      year: '2024',
      duration: '03:12',
      platformSummary: 'Spotify · JioSaavn · Streaming',
      spotifyUrl: 'https://open.spotify.com/artist/2eJEzi0mzJB60zVJf0OjWP',
      youtubeUrl: 'https://www.youtube.com/@videshkarmakar2000',
      artworkUrl: '/src/assets/images/release_mayabono_biharini_1794801498792.jpg',
      notes:
        'Warm harmonic progressions and intimate Lo-Fi ambient motifs building into an uplifting drop.',
    },
    {
      id: 'shiv-tandav-stotram',
      title: 'Shiv Tandav Stotram (Electronic Production)',
      genre: 'Cinematic EDM',
      year: '2025',
      duration: '04:04',
      platformSummary: 'YouTube Featured · Sound Design',
      spotifyUrl: 'https://open.spotify.com/artist/2eJEzi0mzJB60zVJf0OjWP',
      youtubeUrl: 'https://www.youtube.com/@videshkarmakar2000/featured',
      artworkUrl: '/src/assets/images/release_chok_vanga_1794801498867.jpg',
      notes:
        'Orchestral brass, cinematic sub-impacts, and modern festival sound design arranged around timeless rhythmic intensity.',
    },
  ],
  youtubeChannel: {
    channelName: 'Videsh Karmakar',
    handle: '@videshkarmakar2000',
    featuredUrl: 'https://www.youtube.com/@videshkarmakar2000/featured',
    channelUrl: 'https://www.youtube.com/@videshkarmakar2000',
    bannerUrl: 'https://cdn.phototourl.com/member/2026-10-01-d12854f8-ed32-4b58-b930-25a10f591762.jpg',
    description:
      'Official YouTube channel featuring original electronic tracks, festival-energy productions, remixes, and modern sound design showcases.',
    highlights: [
      {
        id: 'yt-featured-channel',
        title: 'Featured Channel Showcase',
        format: 'Official Channel Home',
        duration: 'Updated Regularly',
        summary:
          'Explore the complete featured collection of original electronic releases, visualizers, and sound design projects on @videshkarmakar2000.',
        videoUrl: 'https://www.youtube.com/@videshkarmakar2000/featured',
        thumbnailUrl: 'https://cdn.phototourl.com/member/2026-10-01-d12854f8-ed32-4b58-b930-25a10f591762.jpg',
      },
      {
        id: 'yt-hardstyle',
        title: 'Hardstyle Nation — Electronic Production',
        format: 'Music Video & Visualizer',
        duration: '03:16',
        summary:
          'Festival-grade hardstyle production blending euphoric lead melodies with heavy modern percussion.',
        videoUrl: 'https://www.youtube.com/@videshkarmakar2000/videos',
        thumbnailUrl: '/src/assets/images/release_hardstyle_nation_1794801498867.jpg',
      },
      {
        id: 'yt-shiv-tandav',
        title: 'Shiv Tandav Stotram — Futuristic Remix',
        format: 'Cinematic Electronic',
        duration: '04:04',
        summary:
          'Deep atmospheric synthesis paired with high-impact electronic drops and cinematic staging.',
        videoUrl: 'https://www.youtube.com/@videshkarmakar2000/videos',
        thumbnailUrl: '/src/assets/images/release_chok_vanga_1794801498867.jpg',
      },
    ],
  },
  developedApps: [
    {
      id: 'app-slot-01',
      slotNumber: '01',
      appName: 'MELOFY',
      websiteUrl: '',
      downloadUrl:
        'https://github.com/videshkarmakar-hue/MELOFY/releases/download/v2.0.14/MELOFY-debug-2.0.14.apk',
      tagline: 'Music, Simplified.',
      description:
        'MELOFY is a modern music streaming experience designed for music lovers who appreciate simplicity, elegance, and uninterrupted musical enjoyment. Built as a clean alternative to Spotify and YouTube Music, it focuses on smooth navigation and a distraction-free listening environment.',
      category: 'Android · Music Streaming',
      isPopulated: true,
      isNew: true,
      about: [
        'Welcome to MELOFY, a modern music streaming experience designed for music lovers who appreciate simplicity, elegance, and uninterrupted musical enjoyment.',
        'MELOFY brings a fresh approach to music streaming with a clean, minimalist interface and a thoughtfully designed listening experience. Built for those who want an alternative to traditional music streaming platforms like Spotify and YouTube Music, MELOFY focuses on simplicity, smooth navigation, and a distraction-free musical environment.',
        'Discover music, explore different sounds, enjoy your favourite tracks, and make every listening moment more meaningful — all through one beautifully designed application.',
        'At MELOFY, we believe music deserves an experience as beautiful as the sound itself.',
        'Our philosophy is simple: remove unnecessary complexity, embrace minimalist design, and make music the center of everything. We aim to create a comfortable and enjoyable space where discovering and listening to music feels effortless.',
        'Whether you are enjoying your favorite songs, discovering new music, or simply looking for a cleaner alternative to conventional streaming platforms, MELOFY is designed to make every listening session special.',
        'MELOFY — Feel the Music. Embrace the Simplicity.',
        'Listen. Discover. Feel.',
      ],
      highlights: [
        {
          title: 'Minimalist Design',
          detail: 'Experience a clean, modern, and visually elegant interface.',
        },
        {
          title: 'Music Streaming',
          detail: 'Discover and enjoy music through a convenient streaming experience.',
        },
        {
          title: 'Seamless Navigation',
          detail: 'Explore your music with simple, intuitive, and smooth navigation.',
        },
        {
          title: 'Personal Music Experience',
          detail: 'Enjoy your favorite tracks and create a listening experience that reflects your taste.',
        },
        {
          title: 'Clean Listening Environment',
          detail: 'A thoughtfully designed interface that keeps your focus on the music.',
        },
        {
          title: 'Modern User Experience',
          detail: 'Enjoy an elegant combination of simplicity, performance, and usability.',
        },
        {
          title: 'Spotify & YouTube Music Alternative',
          detail: 'Experience a different approach to everyday music streaming.',
        },
      ],
      appInfo: [
        {label: 'Application', value: 'MELOFY'},
        {label: 'Tagline', value: 'Music, Simplified.'},
        {label: 'Version', value: '2.0.14'},
        {label: 'Platform', value: 'Android'},
        {label: 'Developer', value: 'Videsh Karmakar'},
        {label: 'UI/UX Design', value: 'Figma & Stitch'},
      ],
      designNote:
        'MELOFY is built around the idea of making music the center of everything — removing unnecessary complexity and embracing minimalist design for a clean, effortless listening experience.',
      installationSteps: [
        'Click the Download APK button to download MELOFY v2.0.14 directly.',
        'Open the downloaded MELOFY-debug-2.0.14.apk file on your Android device.',
        'Confirm installation on your compatible Android device to get started.',
      ],
      updatesNote: 'Direct APK release v2.0.14 hosted via GitHub Releases.',
      projectStatus:
        'MELOFY is an evolving project. New features, refinements, and updates may arrive in future releases.',
    },
    {
      id: 'app-slot-02',
      slotNumber: '02',
      appName: 'Loop',
      websiteUrl: 'https://loopfile.ai.studio/',
      tagline: 'Download Everything. From Everywhere.',
      description:
        'Loop is an all-in-one, multi-platform content downloader designed to make downloading media from popular social and entertainment platforms simple and convenient.',
      category: 'Android · Media Utility',
      isPopulated: true,
      about: [
        'Download content from platforms like Facebook, Instagram, YouTube, and many more — all through one unified application. Built to bring multiple platforms together in a clean, simple, and user-friendly downloading experience.',
        'Instead of switching between different downloader websites or applications, Loop brings multi-platform downloading capabilities together in one convenient place. Simple. Universal. Convenient.',
      ],
      highlights: [
        {
          title: 'Multi-Platform Support',
          detail:
            'Download supported content from Facebook, Instagram, YouTube, and many more platforms.',
        },
        {
          title: 'All-in-One Downloader',
          detail:
            'Access multiple platform download capabilities in one application.',
        },
        {
          title: 'Video Downloading',
          detail: 'Save supported online videos to your device.',
        },
        {
          title: 'Audio Downloading',
          detail: 'Download audio where supported.',
        },
        {
          title: 'Simple Experience',
          detail: 'An intuitive interface designed for easy navigation.',
        },
        {
          title: 'Fast & Convenient',
          detail: 'A streamlined downloading process with minimal steps.',
        },
        {
          title: 'Modern Design',
          detail: 'A clean interface focused on usability and accessibility.',
        },
        {
          title: 'Growing Platform Support',
          detail:
            'More supported platforms and improvements may arrive in future releases.',
        },
      ],
      appInfo: [
        {label: 'Application', value: 'Loop'},
        {label: 'Version', value: '1.0.0.0'},
        {label: 'Build', value: '100'},
        {label: 'Platform', value: 'Android'},
        {label: 'iOS', value: 'Coming Soon'},
        {label: 'Developer', value: 'Videsh Karmakar'},
        {label: 'UI/UX Design', value: 'Figma & Stitch'},
      ],
      designNote:
        'Loop is built around the idea of bringing multiple content platforms into one convenient downloading experience, combining thoughtful product design, accessibility, and simplicity.',
      installationSteps: [
        "Visit the project's GitHub repository.",
        'Open the Releases section.',
        'Download the latest available Android release.',
        'Install the APK on your compatible Android device.',
      ],
      updatesNote:
        "Visit the repository's Releases section to discover new versions, feature improvements, bug fixes, and other updates.",
      projectStatus:
        'Loop is an evolving project. New features, platform integrations, performance improvements, and refinements may arrive in future releases.',
      disclaimer:
        'Loop is an independent third-party application and is not affiliated with, endorsed by, or officially connected to Facebook, Instagram, YouTube, or any other supported platform. Users are responsible for respecting the copyright, terms of service, and applicable policies of the platforms and content owners. Download only content you own or have permission to download.',
    },
    {
      id: 'app-slot-03',
      slotNumber: '03',
      appName: 'Mr. PDF',
      websiteUrl: '',
      downloadUrl:
        'https://github.com/videshkarmakar-hue/Mr.-PDF/releases/download/v3.1.8/app-release.apk',
      tagline: 'A Clean Minimalist PDF Tool',
      description:
        'Mr. PDF is an all-in-one PDF utility application designed to make working with PDF documents simple, fast, and effortless.',
      category: 'Android · Productivity · PDF Utilities',
      isPopulated: true,
      about: [
        'Bringing multiple PDF tools together in one convenient application, Mr. PDF focuses on simplicity, productivity, and ease of use. From managing documents to performing everyday PDF tasks, everything is designed to work within a clean and intuitive environment.',
        'Built with a minimalist approach, Mr. PDF makes handling PDF files more accessible, organized, and convenient.',
        'Mr. PDF is built to provide a simple and convenient PDF experience without unnecessary complexity. With a focus on functionality, minimalism, and usability, Mr. PDF aims to make everyday PDF tasks easier and more efficient.',
        'Simple. Minimal. Productive. — That philosophy guides the design and development of Mr. PDF across every interaction.',
      ],
      highlights: [
        {
          title: 'Multiple Tools. One App.',
          detail:
            'Brings multiple PDF utilities together in one application, creating a convenient workspace for everyday document tasks.',
        },
        {
          title: 'Simple. Minimal. Productive.',
          detail:
            'Designed to reduce complexity and improve productivity, making PDF-related tasks easier to access and manage.',
        },
        {
          title: 'Clean & Intuitive Interface',
          detail:
            'Helps users manage and work with PDF documents through an organized layout and effortless navigation.',
        },
      ],
      appInfo: [
        {label: 'Application', value: 'Mr. PDF'},
        {label: 'Tagline', value: 'A Clean Minimalist PDF Tool'},
        {label: 'Version', value: '3.1.8'},
        {label: 'Category', value: 'Productivity · PDF Utilities'},
        {label: 'Platform', value: 'Android'},
        {label: 'Developed & Designed By', value: 'Videsh Karmakar'},
        {label: 'UI/UX & Product Design', value: 'Figma & Stitch'},
        {label: 'Copyright', value: '© 2026 Videsh Karmakar. All rights reserved.'},
      ],
      designNote:
        'Simple. Minimal. Productive. Mr. PDF is built around a clean minimalist philosophy that brings everyday PDF tools together without unnecessary complexity.',
      installationSteps: [
        'Click the Download APK button to download Mr. PDF v3.1.8 directly.',
        'Open the downloaded app-release.apk file on your Android device.',
        'Confirm installation on your compatible Android device to get started.',
      ],
      updatesNote:
        'Direct APK release v3.1.8 hosted via GitHub Releases.',
      legalAndSupport: {
        intro:
          'Mr. PDF is committed to providing a transparent, secure, and reliable experience for every user. The following resources are available for information, assistance, and accountability:',
        items: [
          {
            title: 'Privacy Policy',
            detail:
              'Learn how Mr. PDF collects, uses, and protects user information.',
          },
          {
            title: 'Terms & Conditions',
            detail:
              'Review the terms governing the use of the Mr. PDF application and its services.',
          },
          {
            title: 'Open Source Licenses',
            detail:
              'View the open-source software and components used within Mr. PDF.',
          },
          {
            title: 'Third-Party Licenses',
            detail:
              'Review licenses and acknowledgements for third-party technologies and services.',
          },
          {
            title: 'Contact Support',
            detail:
              'Get in touch with the Mr. PDF support team for assistance.',
          },
          {
            title: 'Report a Problem',
            detail:
              'Report bugs, technical issues, or unexpected behavior.',
          },
          {
            title: 'Copyright Information',
            detail:
              'View copyright notices and intellectual-property information associated with Mr. PDF.',
          },
        ],
      },
      projectStatus:
        'Mr. PDF v3.1.8 · A Clean Minimalist PDF Tool · © 2026 Videsh Karmakar. All rights reserved.',
    },
    {
      id: 'app-slot-04',
      slotNumber: '04',
      appName: 'Naihati Nights',
      websiteUrl: 'https://naihatinights.pages.dev/',
      tagline: 'Explore the Lights. Discover the Pandals. Experience Naihati.',
      description:
        'Naihati Nights is a dedicated travel and navigation guide designed to make exploring Naihati Kali Puja pandals easier, smarter, and more enjoyable.',
      category: 'Android · Travel & Navigation',
      isPopulated: true,
      about: [
        'The app helps visitors discover popular Kali Puja pandals, explore different locations, and navigate between destinations with convenient route and map guidance. Built to make your Naihati Kali Puja experience more organized, accessible, and memorable.',
        "Whether you're a local resident or visiting Naihati to experience its famous Kali Puja celebrations, the app helps you discover pandals and plan your journey with ease. Discover. Navigate. Celebrate.",
      ],
      highlights: [
        {
          title: 'Pandal Discovery',
          detail:
            'Explore popular Naihati Kali Puja pandals and discover festive destinations.',
        },
        {
          title: 'Route Navigation',
          detail: 'Find convenient routes to reach your selected pandal.',
        },
        {
          title: 'Google Maps Integration',
          detail: 'Navigate to destinations with Google Maps guidance.',
        },
        {
          title: 'Travel Planning',
          detail:
            'Make your pandal-hopping journey easier with location-based guidance.',
        },
        {
          title: 'Explore Naihati',
          detail:
            "Discover different areas and experience the city's Kali Puja celebrations.",
        },
        {
          title: 'User-Friendly Design',
          detail: 'A clean and simple interface for a smooth experience.',
        },
        {
          title: 'Convenient Exploration',
          detail: 'Spend less time searching and more time celebrating.',
        },
      ],
      appInfo: [
        {label: 'Application', value: 'Naihati Nights'},
        {label: 'Version', value: '1.0.0'},
        {label: 'Build', value: '100'},
        {label: 'Platform', value: 'Android'},
        {label: 'iOS', value: 'Coming Soon'},
        {label: 'Developer', value: 'Videsh Karmakar'},
        {label: 'UI/UX Design', value: 'Figma & Stitch'},
      ],
      designNote:
        'Naihati Nights is built around the idea of combining convenient navigation, thoughtful design, and location-based discovery to create a better Kali Puja travelling experience.',
      installationSteps: [
        "Visit the project's GitHub repository.",
        'Open the Releases section.',
        'Download the latest available Android release.',
        'Install the APK on your compatible Android device.',
      ],
      updatesNote:
        'Check the GitHub Releases section for the latest versions, new features, improvements, and bug fixes.',
      projectStatus:
        'Naihati Nights is an evolving project dedicated to making Naihati Kali Puja exploration easier and more accessible. More features, improvements, and refinements may arrive in future releases.',
    },
    {
      id: 'app-slot-05',
      slotNumber: '05',
      appName: 'শারদ ভ্রমণ',
      websiteUrl: '',
      downloadUrl:
        'https://github.com/videshkarmakar-hue/Sharod-Vromon/releases/download/v5.1.1.28/Sharod-Vromon-5.1.1.28-debug.apk',
      tagline: 'Explore More. Plan Better. Celebrate Sharad.',
      description:
        "শারদ ভ্রমণ is a dedicated Kolkata Durga Puja Pandal Hopping & Navigation Guide, designed to make exploring the city's Durga Puja pandals easier, smarter, and more organized.",
      category: 'Android · Travel & Navigation',
      isPopulated: true,
      about: [
        'Discover Puja pandals, explore Metro and Railway Station-based destinations, plan North & South Kolkata routes, find nearby essential facilities, and navigate your selected locations with Google Maps. From traditional Bonedi Bari Puja to creative Theme Puja and destinations in Kalyani, everything comes together in one convenient guide.',
        'Instead of searching for individual pandal locations, the app organizes destinations into dedicated sections, helping you discover places and plan your pandal-hopping journey more conveniently. Simple. Organized. Location-Focused.',
      ],
      highlights: [
        {
          title: 'Metro Station-Wise Guide',
          detail: 'Discover pandals based on nearby Metro Stations.',
        },
        {
          title: 'Train Station-Wise Guide',
          detail: 'Explore Puja destinations around Railway Stations.',
        },
        {
          title: 'North & South Kolkata',
          detail: 'Dedicated pandal collections across North and South Kolkata.',
        },
        {
          title: 'Google Maps Integration',
          detail: 'Open destinations and get navigation through Google Maps.',
        },
        {
          title: 'Nearby Facilities',
          detail:
            'Find nearby toilets and restaurants around supported pandal areas.',
        },
        {
          title: 'Bonedi Bari, Theme & Kalyani Puja',
          detail:
            "Explore traditional household celebrations, creative themed pandals, and Kalyani destinations.",
        },
        {
          title: 'Privacy Friendly',
          detail: 'No unnecessary phone permissions required.',
        },
      ],
      features: [
        {
          title: 'Metro Station-Wise Pandal Guide',
          summary: 'Explore Durga Puja pandals organized by nearby Metro Stations.',
          points: [
            'Browse pandals based on selected Metro Stations',
            'Plan convenient Metro-based pandal-hopping routes',
            'Open individual destinations in Google Maps',
          ],
        },
        {
          title: 'Train Station-Wise Pandal Guide',
          summary: 'Find Puja destinations based on nearby Railway Stations.',
          points: [
            'Discover destinations based on your arrival station',
            'Navigate to selected locations using Google Maps',
            'Built for visitors travelling by train',
          ],
        },
        {
          title: 'North & South Kolkata Guides',
          summary: 'Dedicated regional collections for streamlined route planning.',
          points: [
            'Organized North and South Kolkata pandal listings',
            'Individual destination details with Maps guidance',
          ],
        },
        {
          title: 'Nearby Toilets & Restaurants',
          summary: 'Locate essential facilities around supported pandal areas.',
          points: [
            'Identify nearby toilet facilities and dining spots',
            'Open selected facilities directly for navigation',
          ],
        },
        {
          title: 'Bonedi Bari, Theme & Kalyani Puja',
          summary: 'Curated cultural and artistic Puja collections.',
          points: [
            'Traditional Bonedi Bari heritage celebrations',
            'Distinctive Theme Puja presentations',
            'Dedicated Kalyani Puja listings with Maps support',
          ],
        },
        {
          title: 'Google Maps Integration',
          summary: 'Seamless destination discovery paired with turn-by-turn navigation.',
          points: [
            'View selected locations and open directly in Google Maps',
            'Plan multi-stop journeys across pandals and facilities',
          ],
        },
      ],
      privacyNote:
        'Designed with privacy and simplicity in mind. Users can open supported destinations through Google Maps without granting unnecessary device permissions.',
      privacyExcluded: [
        'Contacts',
        'Phone Calls',
        'SMS',
        'Camera',
        'Microphone',
        'Photos or Media',
        'Device Files',
        'Device Sensors',
      ],
      appInfo: [
        {label: 'Application', value: 'শারদ ভ্রমণ'},
        {label: 'Category', value: 'Travel & Navigation'},
        {label: 'Platform', value: 'Android'},
        {label: 'Navigation', value: 'Google Maps'},
        {label: 'Developer', value: 'Videsh Karmakar'},
        {label: 'UI/UX Design', value: 'Figma & Stitch'},
      ],
      designNote:
        'শারদ ভ্রমণ is built around the idea of combining organized destination discovery, practical travel planning, and map-based navigation to create a better Durga Puja exploration experience.',
      installationSteps: [
        "Visit the project's GitHub repository.",
        'Open the Releases section.',
        'Download the latest available Android release.',
        'Install the APK on your compatible Android device.',
      ],
      updatesNote:
        'Visit the GitHub Releases section for new app versions, updated Puja destination listings, improved navigation, and bug fixes.',
      projectStatus:
        'শারদ ভ্রমণ is an evolving project. Features, destination information, and improvements may be introduced in future releases.',
    },
    {
      id: 'app-slot-06',
      slotNumber: '06',
      appName: 'V-Tune 3.0',
      websiteUrl: 'https://vtune3.ai.studio/',
      tagline: 'Music Without Limits. Built for Everyone.',
      description:
        'V-Tune 3.0 is a lightweight music streaming alternative to Spotify and YouTube Music, specially designed for low-end devices. It focuses on simplicity, performance, and an effortless listening experience without unnecessary complexity.',
      category: 'Android · Music Streaming',
      isPopulated: true,
      about: [
        'V-Tune 3.0 aims to deliver a modern music experience while keeping performance and accessibility at its core.',
        "Whether you're using a high-end smartphone or a budget device, V-Tune focuses on providing a clean, lightweight, and responsive experience. Simple. Lightweight. Smooth.",
      ],
      highlights: [
        {
          title: 'Music Experience',
          detail: 'An alternative to Spotify and YouTube Music.',
        },
        {
          title: 'Lightweight Performance',
          detail: 'Specially designed for low-end devices.',
        },
        {
          title: 'Device Friendly',
          detail: 'Focused on smooth performance across Android devices.',
        },
        {
          title: 'Modern Design',
          detail: 'Clean interface with a user-friendly experience.',
        },
        {
          title: 'Accessible Experience',
          detail: 'Designed to make music listening simple and convenient.',
        },
      ],
      appInfo: [
        {label: 'Application', value: 'V-Tune 3.0'},
        {label: 'Version', value: '1.0.0'},
        {label: 'Build', value: '100'},
        {label: 'Platform', value: 'Android'},
        {label: 'iOS', value: 'Coming Soon'},
        {label: 'Developer', value: 'Videsh Karmakar'},
        {label: 'UI/UX Design', value: 'Figma & Stitch'},
      ],
      designNote:
        'V-Tune is built around the idea of combining thoughtful product design with lightweight performance to create a better music experience.',
      installationSteps: [
        "Visit the project's GitHub repository.",
        'Open the Releases section.',
        'Download the latest available Android release.',
        'Install the APK on your compatible Android device.',
      ],
      updatesNote:
        'Check the GitHub Releases section for new versions, improvements, and updates.',
      projectStatus:
        'V-Tune 3.0 is an evolving project. More improvements, refinements, and updates may arrive in future releases.',
    },
    {
      id: 'app-slot-07',
      slotNumber: '07',
      appName: "What's ME",
      websiteUrl: '',
      downloadUrl:
        'https://github.com/videshkarmakar-hue/What-s-ME/releases/download/v1.0.14/What-s-ME-v1.0.14-release.apk',
      tagline: 'Your Friends WhatsApp Status Can Save on Your Phone',
      description:
        "What's ME is a simple and convenient status-saving application designed to help you save your friends' WhatsApp Status updates directly to your phone. Built with a focus on simplicity, speed, and ease of use, it makes it effortless to view, download, and manage WhatsApp Status photos and videos in one convenient place.",
      category: 'Android · Media Utility',
      isPopulated: true,
      about: [
        "What's ME is built to make saving WhatsApp Status updates simple, quick, and convenient.",
        'The application provides an easy-to-use interface where users can discover available status updates, save photos and videos directly to their device, and access their saved content whenever they want.',
        'Designed with simplicity and usability in mind, it keeps the entire experience straightforward without unnecessary complexity.',
        'Simple. Fast. Convenient. — That philosophy guides the design and development of What\'s ME across every interaction.',
      ],
      highlights: [
        {
          title: 'Save Status Photos',
          detail: "Save your friends' WhatsApp Status photos directly to your phone.",
        },
        {
          title: 'Save Status Videos',
          detail: 'Keep entertaining status videos in one convenient place.',
        },
        {
          title: 'Simple & Fast',
          detail: 'A straightforward experience designed for speed and ease of use.',
        },
        {
          title: 'Easy to Use',
          detail: 'Discover available status updates and save them in just a few taps.',
        },
        {
          title: 'Manage Saved Content',
          detail: 'Access everything you have saved whenever you want.',
        },
        {
          title: 'Clean Interface',
          detail: 'An intuitive layout built around simplicity and usability.',
        },
      ],
      appInfo: [
        {label: 'Application', value: "What's ME"},
        {label: 'Tagline', value: 'Your Friends WhatsApp Status Can Save on Your Phone'},
        {label: 'Version', value: '1.0.8'},
        {label: 'Platform', value: 'Android'},
        {label: 'Developed & Designed By', value: 'Videsh Karmakar'},
        {label: 'UI/UX & Product Design', value: 'Figma & Stitch'},
        {label: 'Copyright', value: '© 2026 Videsh Karmakar. All rights reserved.'},
      ],
      designNote:
        'Simple. Fast. Convenient. What\'s ME is built around a straightforward philosophy that makes saving WhatsApp Status updates effortless without unnecessary complexity.',
      installationSteps: [
        'Click the Download APK button to download What\'s ME v1.0.14 directly.',
        'Open the downloaded What-s-ME-v1.0.14-release.apk file on your Android device.',
        'Confirm installation on your compatible Android device to get started.',
      ],
      updatesNote: 'Direct APK release v1.0.14 hosted via GitHub Releases.',
      legalAndSupport: {
        intro:
          "What's ME is committed to providing a transparent, secure, and reliable experience for every user. The following resources are available for information, assistance, and accountability:",
        items: [
          {
            title: 'Privacy Policy',
            detail: "Learn how What's ME handles and protects user information.",
          },
          {
            title: 'Terms & Conditions',
            detail: "Review the terms governing the use of the What's ME application and its services.",
          },
          {
            title: 'Open Source Licenses',
            detail: "View the open-source software and components used within What's ME.",
          },
          {
            title: 'Third-Party Licenses',
            detail:
              'Review licenses and acknowledgements for third-party technologies and services.',
          },
          {
            title: 'Contact Support',
            detail: "Get in touch with the What's ME support team for assistance.",
          },
          {
            title: 'Report a Problem',
            detail: 'Report bugs, technical issues, or unexpected application behavior.',
          },
          {
            title: 'Copyright Information',
            detail:
              "View copyright notices and intellectual-property information associated with What's ME.",
          },
        ],
      },
      projectStatus:
        "What's ME v1.0.14 · Your Friends WhatsApp Status Can Save on Your Phone · © 2026 Videsh Karmakar. All rights reserved.",
      disclaimer:
        "What's ME is an independent third-party application and is not affiliated with, endorsed by, or officially connected to WhatsApp or Meta. Users are responsible for respecting the copyright, terms of service, and applicable policies of the platform and content owners. Save only content you own or have permission to save.",
    },
    {
      id: 'app-slot-08',
      slotNumber: '08',
      appName: 'Floppy',
      websiteUrl: '',
      downloadUrl:
        'https://github.com/videshkarmakar-hue/Floppy/releases/download/v3.0.3/What-s-ME-v1.0.14-release.apk',
      tagline: 'A Clean Minimalist Next Generation File Manager',
      description:
        'Floppy is a modern file management application designed around a simple idea: managing files should feel effortless. Built with a focus on simplicity, organization, and performance, it provides a clean and intuitive environment to browse, manage, organize, and access files with ease.',
      category: 'Android · File Management',
      isPopulated: true,
      about: [
        'Floppy is built to deliver a modern file management experience without unnecessary complexity.',
        'The product combines a clean visual language with intuitive navigation, allowing users to browse, organize, and manage their files through a simple and streamlined interface.',
        'From everyday file operations to effortless folder navigation, Floppy aims to make file management feel more natural and accessible.',
        'Clean. Minimal. Efficient. — That philosophy guides the design and development of Floppy across every interaction.',
      ],
      highlights: [
        {
          title: 'Clean & Minimal',
          detail: 'A focused visual language that keeps file management simple and uncluttered.',
        },
        {
          title: 'Intuitive Navigation',
          detail: 'Browse folders and files through a natural, straightforward structure.',
        },
        {
          title: 'Effortless Organization',
          detail: 'Organize and manage your digital files with minimal steps.',
        },
        {
          title: 'Performance Focused',
          detail: 'Designed to feel fast, focused, and responsive in everyday use.',
        },
        {
          title: 'Everyday File Operations',
          detail: 'Handle routine file tasks in one streamlined environment.',
        },
        {
          title: 'Modern Experience',
          detail: 'A next-generation file manager built around usability and clarity.',
        },
      ],
      appInfo: [
        {label: 'Application', value: 'Floppy'},
        {label: 'Tagline', value: 'A Clean Minimalist Next Generation File Manager'},
        {label: 'Version', value: '3.0.3'},
        {label: 'Platform', value: 'Android'},
        {label: 'iOS', value: 'Coming Soon'},
        {label: 'Developed & Designed By', value: 'Videsh Karmakar'},
        {label: 'UI/UX & Product Design', value: 'Figma & Stitch'},
        {label: 'Copyright', value: '© 2026 Videsh Karmakar. All rights reserved.'},
      ],
      designNote:
        'Clean. Minimal. Efficient. Floppy is built around a modern design philosophy that makes browsing, organizing, and managing files feel effortless.',
      installationSteps: [
        'Click the Download APK button to download Floppy v3.0.3 directly.',
        'Open the downloaded What-s-ME-v1.0.14-release.apk file on your Android device.',
        'Confirm installation on your compatible Android device to get started.',
      ],
      updatesNote:
        'Direct APK release v3.0.3 hosted via GitHub Releases. iOS support is planned as Coming Soon.',
      legalAndSupport: {
        intro:
          'Floppy is committed to providing a transparent, secure, and reliable experience for every user. The following resources are available for information, assistance, and accountability:',
        items: [
          {
            title: 'Privacy Policy',
            detail: 'Learn how Floppy collects, uses, and protects user information.',
          },
          {
            title: 'Terms & Conditions',
            detail: 'Review the terms governing the use of the Floppy application and services.',
          },
          {
            title: 'Open Source Licenses',
            detail: 'View the open-source software and components used within Floppy.',
          },
          {
            title: 'Third-Party Licenses',
            detail:
              'Review licenses and acknowledgements for third-party technologies and services.',
          },
          {
            title: 'Contact Support',
            detail: 'Get in touch with the Floppy support team for assistance.',
          },
          {
            title: 'Report a Problem',
            detail: 'Report bugs, technical issues, or unexpected behavior.',
          },
          {
            title: 'Copyright Information',
            detail:
              'View copyright notices and intellectual-property information associated with Floppy.',
          },
        ],
      },
      projectStatus:
        'Floppy v3.0.3 · A Clean Minimalist Next Generation File Manager · © 2026 Videsh Karmakar. All rights reserved.',
    },
    {
      id: 'app-slot-09',
      slotNumber: '09',
      appName: 'Imvory',
      websiteUrl: '',
      downloadUrl:
        'https://github.com/videshkarmakar-hue/Imvory/releases/download/v2.0.5.0/imvory-2.0.0.0-foss-arm64-v8a-debug.apk',
      tagline: 'All-in-One Image & PDF Editing Studio',
      description:
        'Imvory is an all-in-one Image and PDF Editing application designed to bring powerful editing capabilities, flexible customization, and multiple creative tools together in one convenient platform.',
      category: 'Android · Image & PDF Editor',
      isPopulated: true,
      about: [
        'With Imvory, you can edit images and PDF documents using thousands of possible editing options, all from a single application. Whether you want to make quick image adjustments, customize visual content, modify PDF documents, or manage your creative editing workflow, Imvory provides a unified environment to get things done.',
        'No need to switch between multiple applications for different editing tasks. Imvory brings your image and PDF editing experience together.',
        'Imvory is built around one simple idea: Thousands of editing possibilities. One powerful application. From everyday image editing to document customization, Imvory aims to make creative and document editing more accessible, convenient, and efficient.',
        "Designed with versatility in mind, Imvory brings multiple editing possibilities into one application, helping users complete different editing tasks without unnecessary complexity. Whether you're a casual user, student, content creator, designer, or someone who frequently works with digital documents, Imvory is designed to be your everyday editing companion.",
        'Imvory — Edit More. Create Freely. Everything in One Place.',
      ],
      highlights: [
        {
          title: 'All-in-One',
          detail: 'Image and PDF editing in one application.',
        },
        {
          title: 'Versatility',
          detail: 'Multiple editing possibilities in a single workspace.',
        },
        {
          title: 'Creativity',
          detail: 'Flexible image customization for different creative needs.',
        },
        {
          title: 'Productivity',
          detail: 'A convenient editing workflow without switching apps.',
        },
        {
          title: 'Accessibility',
          detail: 'Designed for everyday editing tasks.',
        },
        {
          title: 'Convenience',
          detail: 'Multiple tools under one roof.',
        },
      ],
      features: [
        {
          title: 'Advanced Image Editing',
          summary: 'Edit images with multiple customization options.',
          points: [
            'Explore different image editing possibilities.',
            'Customize images according to your creative needs.',
            'Make visual adjustments with the available editing tools.',
            'Work with images in one convenient environment.',
          ],
        },
        {
          title: 'Powerful PDF Editing',
          summary: 'Edit PDF documents using the available editing options.',
          points: [
            'Customize PDF content and document elements.',
            'Work with PDF files in a unified editing environment.',
            'Manage everyday PDF editing tasks.',
            'Access multiple PDF customization possibilities.',
          ],
        },
        {
          title: 'Multiple Editing Options',
          summary: 'Thousands of possible image and PDF editing combinations.',
          points: [
            'Multiple editing possibilities in one application.',
            'Flexible editing experience.',
            'Creative customization options.',
            'Convenient access to different editing tools.',
          ],
        },
        {
          title: 'All-in-One Experience',
          summary: 'Image and PDF editing in one application.',
          points: [
            'No need to depend on multiple editing applications for supported tasks.',
            'A unified workspace for different editing requirements.',
            'A convenient and accessible editing workflow.',
          ],
        },
        {
          title: 'User-Friendly Experience',
          summary: 'Simple, organized, and built for everyday use.',
          points: [
            'Simple and accessible application experience.',
            'Organized editing workflow.',
            'Designed for convenient everyday use.',
            'Focused on functionality and usability.',
          ],
        },
      ],
      appInfo: [
        {label: 'Application', value: 'Imvory'},
        {label: 'Tagline', value: 'All-in-One Image & PDF Editing Studio'},
        {label: 'Category', value: 'Image & PDF Editor'},
        {label: 'Platform', value: 'Android'},
        {label: 'Primary Purpose', value: 'Image and PDF Editing'},
        {label: 'Editing Experience', value: 'Multiple Editable Options'},
        {label: 'Application Type', value: 'All-in-One Editing Solution'},
        {label: 'Repository', value: 'Imvory'},
        {label: 'Developed & Maintained By', value: 'Videsh Karmakar'},
      ],
      designNote:
        'One App. Thousands of Editing Possibilities. Edit Images. Customize PDFs. Create Without Limits. Imvory is built around making image and PDF editing more convenient, accessible, and versatile.',
      installationSteps: [
        'Visit the Imvory GitHub Releases.',
        'Find the latest available release.',
        'Download the available APK file.',
        'Install the APK on your Android device.',
        'Open Imvory and explore its editing capabilities.',
      ],
      updatesNote:
        'Always download the latest stable release for the newest available improvements and features. Future updates may include additional image editing capabilities, more PDF editing options, improved performance, an enhanced interface, new customization features, bug fixes, and additional productivity tools.',
      privacyNote:
        'Your privacy matters. Imvory aims to provide a convenient editing experience while respecting user privacy. For details about permissions, data handling, storage, and privacy practices, refer to the application implementation and official privacy documentation.',
      disclaimer:
        'Android may ask you to allow installation from unknown sources when installing an APK downloaded from GitHub. Feature availability depends on the installed application version. The licensing terms of Imvory are determined by the license included in the repository — review the LICENSE file before redistributing or modifying the project.',
      projectStatus:
        'Imvory v2.0.5.0 · One App. Thousands of Editing Possibilities. · Developed & Maintained by Videsh Karmakar.',
    },
    {
      id: 'app-slot-10',
      slotNumber: '10',
      appName: 'CINÉRA',
      websiteUrl: 'https://cinera-videsh.vercel.app/',
      tagline: 'Your Ultimate World of Entertainment',
      description:
        'CINÉRA is an all-in-one digital entertainment destination designed to bring movies, web series, live television, sports and offline entertainment together in one seamless platform.',
      category: 'Web · Entertainment Streaming',
      isPopulated: true,
      about: [
        'Welcome to CINÉRA, an all-in-one digital entertainment destination designed to bring movies, web series, live television, sports and offline entertainment together in one seamless platform.',
        "Experience entertainment without boundaries. Explore an extensive collection of movies and series, enjoy live television, follow exciting sports entertainment, and download your favorite movies and series to enjoy later, even when you're offline.",
        'With a modern interface, convenient navigation and an immersive streaming experience, CINÉRA makes discovering and enjoying entertainment easier than ever.',
        'Our vision is to bring different forms of digital entertainment together under one roof. We believe entertainment should be convenient, accessible and enjoyable. From cinematic masterpieces to engaging web series, live television and thrilling sports entertainment, CINÉRA aims to make every viewing moment special.',
        'Entertainment, Reimagined. One Platform. Multiple Experiences. Endless Entertainment.',
        'CINÉRA — Stream · Discover · Download · Enjoy. Your Entertainment. Your Choice. Your CINÉRA.',
      ],
      highlights: [
        {
          title: 'Movies Collection',
          detail:
            'Discover movies across different genres, categories and languages. Explore cinematic experiences and find something exciting to watch.',
        },
        {
          title: 'Web Series & TV Shows',
          detail:
            'Enjoy engaging stories, entertaining series and episodic content, all in one place.',
        },
        {
          title: 'Live Television',
          detail:
            'Watch available live TV channels and stay connected with your favorite television entertainment.',
        },
        {
          title: 'Live Sports',
          detail:
            'Experience the excitement of sports entertainment with available live sports coverage and programming.',
        },
        {
          title: 'Download & Watch Offline',
          detail:
            'Download your favorite movies and series (where supported) and enjoy your selected entertainment anytime, without requiring an active internet connection.',
        },
        {
          title: 'Free Streaming Experience',
          detail:
            'Explore available entertainment without subscription fees, making your viewing experience more accessible.',
        },
        {
          title: 'Modern User Interface',
          detail:
            'Enjoy a clean, elegant and user-friendly interface designed for smooth navigation and convenient content discovery.',
        },
      ],
      features: [
        {
          title: 'Movies & Series Library',
          summary: 'A wide collection of movies, web series and TV shows in one place.',
          points: [
            'Discover movies across different genres, categories and languages',
            'Enjoy engaging stories, entertaining series and episodic content',
            'Find something exciting to watch from a growing collection',
          ],
        },
        {
          title: 'Live Television & Sports',
          summary: 'Stay connected with live TV channels and sports entertainment.',
          points: [
            'Watch available live TV channels',
            'Follow available live sports coverage and programming',
            'Experience different forms of entertainment under one roof',
          ],
        },
        {
          title: 'Download & Watch Offline',
          summary: 'Keep your favorite entertainment available wherever you go.',
          points: [
            'Download your favorite movies and series where supported',
            'Enjoy selected entertainment anytime without an active internet connection',
            'Take your entertainment with you on the move',
          ],
        },
        {
          title: 'Modern Streaming Experience',
          summary: 'A clean, elegant and immersive way to discover entertainment.',
          points: [
            'Modern user interface designed for smooth navigation',
            'Convenient content discovery across movies, series, live TV and sports',
            'Free streaming experience without subscription fees',
          ],
        },
      ],
      appInfo: [
        {label: 'Application', value: 'CINÉRA'},
        {label: 'Tagline', value: 'Your Ultimate World of Entertainment'},
        {label: 'Category', value: 'Entertainment Streaming'},
        {label: 'Platform', value: 'Web'},
        {label: 'Content', value: 'Movies · Web Series · Live TV · Sports'},
        {label: 'Offline Viewing', value: 'Download & Watch Offline (where supported)'},
        {label: 'Access', value: 'Free Streaming Experience'},
        {label: 'Developed & Designed By', value: 'Videsh Karmakar'},
      ],
      designNote:
        'CINÉRA is built around the idea of bringing movies, web series, live television, sports and offline entertainment together under one roof, with a clean, modern interface designed for effortless discovery and viewing.',
      projectStatus:
        'CINÉRA is an evolving project. New movies, series, live channels, sports coverage and platform improvements may arrive over time.',
      disclaimer:
        'CINÉRA is an independent entertainment platform. Content availability, live channel access, sports coverage and offline downloads may vary and depend on the sources and regions supported by the platform.',
    },
  ],
};
