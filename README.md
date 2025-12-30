# Instagram Analytics Dashboard

A modern, beautiful Instagram analytics dashboard built with Next.js 14, TypeScript, and Tailwind CSS. Track your Instagram performance with comprehensive analytics, AI-powered insights, and stunning visualizations.

## Features

- 📊 **Comprehensive Analytics**: Track engagement, reach, impressions, and more
- 📈 **Content Performance**: Analyze post performance over time with interactive charts
- 👥 **Audience Insights**: Monitor follower growth and engagement metrics
- #️⃣ **Hashtag Analysis**: Discover your top-performing hashtags and get recommendations
- 🤖 **AI-Powered Insights**: Get personalized recommendations to optimize your strategy
- 📄 **CSV Upload**: Upload Instagram data CSV files for analysis without API access
- 🧠 **NLP & ML Analysis**: Advanced sentiment analysis, topic extraction, and content insights
- 🎨 **Beautiful UI**: Instagram-themed design with glassmorphism effects and smooth animations
- 📱 **Mobile-First**: Responsive design that works perfectly on all devices
- 🌙 **Dark Mode**: Full dark mode support

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom Instagram gradient theme
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Animations**: Framer Motion
- **State Management**: Zustand with persistence
- **API**: Instagram Graph API
- **CSV Processing**: PapaParse
- **NLP Analysis**: Custom browser-compatible sentiment and topic analysis

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- Instagram Business or Creator account
- Facebook Developer account (for API access)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd Instagramapi
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Setting Up Instagram API

1. **Create a Facebook App**:
   - Go to [Facebook Developers](https://developers.facebook.com/apps)
   - Click "Create App" and select "Business" type
   - Fill in your app details

2. **Add Instagram Basic Display**:
   - In your app dashboard, go to "Add Products"
   - Find "Instagram Basic Display" and click "Set Up"
   - Configure OAuth redirect URIs

3. **Get Your Access Token**:
   - Use the OAuth flow or Graph API Explorer to generate a token
   - Get your Instagram Business Account ID

4. **Connect in the App**:
   - Go to the Setup page in the app
   - Enter your Access Token and User ID
   - Click "Connect Account"

### Uploading CSV Data

Alternatively, you can upload a CSV file with your Instagram data:

1. **Export Your Instagram Data**:
   - Request your data from Instagram Settings
   - Download the CSV export file

2. **Upload in the App**:
   - Go to the Upload page (`/upload`)
   - Drag and drop your CSV file or click to browse
   - The system will automatically parse and analyze your data

3. **CSV Format**:
   - Supports various Instagram export formats
   - Should include columns like: caption, likes, comments, timestamp, media_url
   - The system automatically detects and maps common field names

**CSV Upload Features**:
- ✅ Automatic format detection
- ✅ Flexible field mapping
- ✅ Error handling and validation
- ✅ Full analytics support (same as API data)
- ✅ NLP and ML analysis enabled

## Project Structure

```
├── app/
│   ├── api/instagram/     # API route handlers
│   ├── dashboard/         # Main dashboard page
│   ├── analytics/         # Content analytics page
│   ├── audience/          # Audience insights page
│   ├── hashtags/          # Hashtag analysis page
│   ├── insights/          # AI insights page
│   ├── nlp-insights/      # NLP & ML analysis page
│   ├── upload/            # CSV upload page
│   └── setup/             # Setup/configuration page
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── analytics/         # Analytics-specific components
│   ├── csv/               # CSV upload components
│   └── Navigation.tsx     # Main navigation component
├── lib/
│   ├── instagram.ts       # Instagram API functions
│   ├── csv-processor.ts   # CSV parsing and processing
│   ├── nlp-analysis.ts    # NLP and ML analysis functions
│   ├── store.ts           # Zustand state management
│   └── utils.ts           # Utility functions
└── public/                # Static assets
```

## Features in Detail

### Dashboard Overview
- Profile statistics (followers, following, posts, engagement rate)
- Recent posts grid with hover effects
- Best performing post highlight

### Content Analytics
- Post performance charts (likes, comments, engagement over time)
- Content type breakdown (image/video/carousel)
- Engagement rate by content type

### Audience Insights
- Follower growth chart (last 30 days)
- Follower/following ratio
- Active hours visualization (when available)
- Demographics breakdown (when available)

### Hashtag Analysis
- Extract and analyze hashtags from posts
- Top hashtags by engagement
- Hashtag performance metrics
- Recommendations based on your niche

### AI-Powered Insights
- Best time to post recommendations
- Content type performance analysis
- Engagement optimization tips
- Personalized strategy recommendations

### NLP & ML Analysis
- **Sentiment Analysis**: Analyze the sentiment of your captions (positive/neutral/negative)
- **Topic Extraction**: Identify main topics and themes in your content
- **Keyword Analysis**: Extract and rank important keywords
- **Content Quality Score**: Calculate readability and content quality metrics
- **Engagement Predictors**: Identify factors that correlate with higher engagement
- **ML Recommendations**: AI-powered suggestions based on content analysis

## API Integration

The app uses the Instagram Graph API with the following endpoints:

- `GET /{user-id}` - Get profile information
- `GET /{user-id}/media` - Get user's media posts
- `GET /{media-id}/insights` - Get media insights
- `GET /{user-id}/insights` - Get user insights

## Styling

The app uses a custom Instagram-themed color palette:
- Yellow: `#F58529`
- Pink: `#DD2A7B`
- Purple: `#8134AF`
- Blue: `#515BD4`

Custom Tailwind utilities:
- `instagram-gradient` - Instagram gradient background
- `glassmorphism` - Glassmorphism effect
- `text-gradient` - Gradient text effect

## Performance

- Lazy loading for components
- API response caching
- Optimized images with Next.js Image
- Debounced data fetching
- React.memo for heavy components

## Data Storage

Currently, credentials and data are stored in localStorage using Zustand's persist middleware. For production use, you should:

1. Implement secure server-side storage
2. Use encrypted database storage
3. Implement proper authentication
4. Add rate limiting and API key rotation

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## License

MIT License - feel free to use this project for your own purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using Next.js and TypeScript

