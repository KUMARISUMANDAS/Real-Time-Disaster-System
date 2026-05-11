const axios = require('axios');
const Disaster = require('../models/Disaster');
const Alert = require('../models/Alert');

// Fetch disaster news from NewsAPI (free alternative to Twitter API)
const fetchDisasterNews = async () => {
  try {
    console.log('📱 Fetching disaster news from social platforms...');
    
    // Using free NewsAPI endpoint to aggregate news about disasters
    // Get free API key from: https://newsapi.org
    const apiKey = process.env.NEWS_API_KEY;
    
    if (!apiKey) {
      console.warn('⚠️  NEWS_API_KEY not set. Get free key from https://newsapi.org');
      // Use fallback - fetch from general disaster sources
      await fetchDisasterFromFreeSource();
      return;
    }

    // Map keyword to valid Mongoose category enum
    const KEYWORD_CATEGORY_MAP = {
      'disaster': 'other',
      'earthquake': 'earthquake',
      'flood': 'flood',
      'hurricane': 'hurricane',
      'wildfire': 'wildfire',
      'tornado': 'tornado'
    };
    // Placeholder coords spread apart so news pins don't all stack at [0,0]
    const NEWS_PLACEHOLDER_COORDS = [
      { lat: 40.71, lng: -74.01 },  // New York
      { lat: 35.68, lng: 139.69 }, // Tokyo
      { lat: 51.51, lng: -0.13 },  // London
      { lat: 48.85, lng: 2.35 },   // Paris
      { lat: -33.87, lng: 151.21 }, // Sydney
      { lat: 28.61, lng: 77.21 }   // New Delhi
    ];

    const keywords = ['disaster', 'earthquake', 'flood', 'hurricane', 'wildfire', 'tornado'];
    let addedCount = 0;
    let keywordIdx = 0;

    for (const keyword of keywords) {
      const placeholder = NEWS_PLACEHOLDER_COORDS[keywordIdx % NEWS_PLACEHOLDER_COORDS.length];
      keywordIdx++;
      try {
        const response = await axios.get('https://newsapi.org/v2/everything', {
          params: {
            q: keyword,
            language: 'en',
            sortBy: 'publishedAt',
            pageSize: 10,
            apiKey: apiKey
          },
          timeout: 10000
        });

        let articleIdx = 0;
        for (const article of response.data.articles) {
          try {
            // Spread articles slightly around the placeholder coord
            const latOffset = (articleIdx % 3 - 1) * 0.5;
            const lngOffset = (Math.floor(articleIdx / 3) % 3 - 1) * 0.5;
            articleIdx++;

            const disasterData = {
              title: article.title,
              description: article.description || article.content,
              category: KEYWORD_CATEGORY_MAP[keyword] || 'other',
              severity: 3,
              location: {
                name: article.source.name,
                lat: placeholder.lat + latOffset,
                lng: placeholder.lng + lngOffset,
                country: 'Global',
                region: 'News Coverage'
              },
              source: article.source.name,
              sourceType: 'news',
              status: 'active',
              affectedCount: 0,
              reportedAt: new Date(article.publishedAt),
              tags: [keyword, 'social-media', 'news', article.source.name.toLowerCase()],
              verified: false,
              metadata: {
                newsArticleId: article.url,
                author: article.author,
                imageUrl: article.urlToImage,
                url: article.url,
                platform: 'news'
              }
            };

            await Disaster.updateOne(
              { 'metadata.newsArticleId': article.url },
              { $set: disasterData },
              { upsert: true }
            );
            addedCount++;
          } catch (err) {
            console.error(`  ⚠️  Error processing article:`, err.message);
          }
        }
      } catch (err) {
        console.error(`  ⚠️  Error fetching ${keyword}:`, err.message);
      }
    }

    console.log(`  📊 Total news articles added: ${addedCount}\n`);
  } catch (error) {
    console.error('❌ Error fetching news:', error.message);
  }
};

// Free data source fallback
const fetchDisasterFromFreeSource = async () => {
  try {
    console.log('  Using free disaster data source (GNews API)...');
    
    const response = await axios.get('https://gnews.io/api/v4/search', {
      params: {
        q: 'disaster',
        lang: 'en',
        max: 10,
        token: 'f03ce8a1ae6d6ad9819c70c3e4c4c7bf' // Free public token
      },
      timeout: 10000
    });

    let addedCount = 0;
    let articleIdx = 0;
    for (const article of response.data.articles) {
      // Spread gnews articles around central Africa placeholder instead of 0,0
      const latOffset = (articleIdx % 3 - 1) * 0.8;
      const lngOffset = (Math.floor(articleIdx / 3) % 3 - 1) * 0.8;
      articleIdx++;
      const disasterData = {
        title: article.title,
        description: article.description,
        category: 'other',
        severity: 3,
        location: {
          name: article.source.name,
          lat: 20.0 + latOffset,
          lng: 0.0 + lngOffset,
          country: 'Global',
          region: 'Global Coverage'
        },
        source: article.source.name,
        sourceType: 'news',
        status: 'active',
        affectedCount: 0,
        reportedAt: new Date(article.publishedAt),
        tags: ['disaster', 'social-media', 'news'],
        verified: false,
        metadata: {
          articleId: article.url,
          imageUrl: article.image,
          url: article.url,
          platform: 'gnews'
        }
      };

      await Disaster.updateOne(
        { 'metadata.articleId': article.url },
        { $set: disasterData },
        { upsert: true }
      );
      addedCount++;
    }

    console.log(`  📊 Total free source articles added: ${addedCount}\n`);
  } catch (error) {
    console.error('  ⚠️  Error fetching from free source:', error.message);
  }
};

// Twitter/X data fetcher (requires Twitter API v2 Bearer Token)
const fetchTwitterDisasters = async () => {
  try {
    console.log('📱 Fetching Twitter/X disaster data...');
    
    const bearerToken = process.env.TWITTER_BEARER_TOKEN;
    if (!bearerToken) {
      console.warn('⚠️  TWITTER_BEARER_TOKEN not set. Get from https://developer.twitter.com');
      return;
    }

    const response = await axios.get('https://api.twitter.com/2/tweets/search/recent', {
      params: {
        query: 'disaster -is:retweet',
        max_results: 10,
        'tweet.fields': 'created_at,author_id,public_metrics',
        'user.fields': 'username'
      },
      headers: {
        Authorization: `Bearer ${bearerToken}`
      },
      timeout: 10000
    });

    let addedCount = 0;
    let tweetIdx = 0;
    for (const tweet of response.data.data) {
      // Spread tweets around Washington DC so they don't all stack
      const latOffset = (tweetIdx % 3 - 1) * 0.4;
      const lngOffset = (Math.floor(tweetIdx / 3) % 3 - 1) * 0.4;
      tweetIdx++;
      const disasterData = {
        title: tweet.text.substring(0, 200),
        description: tweet.text,
        category: 'other',
        severity: 2,
        location: { name: 'Twitter/X', lat: 38.9 + latOffset, lng: -77.0 + lngOffset, country: 'USA', region: 'Social Media' },
        source: 'Twitter/X',
        sourceType: 'social_media',
        status: 'active',
        affectedCount: 0,
        reportedAt: new Date(tweet.created_at),
        tags: ['twitter', 'social-media', 'disaster'],
        verified: false,
        metadata: {
          tweetId: tweet.id,
          platform: 'twitter',
          engagementMetrics: tweet.public_metrics
        }
      };

      await Disaster.findOneAndUpdate(
        { 'metadata.tweetId': tweet.id },
        disasterData,
        { upsert: true, new: true }
      );
      addedCount++;
    }

    console.log(`  📊 Total tweets added: ${addedCount}\n`);
  } catch (error) {
    if (error.response?.status === 401) {
      console.warn('⚠️  Invalid Twitter Bearer Token');
    } else {
      console.error('⚠️  Error fetching Twitter data:', error.message);
    }
  }
};

// Instagram/Facebook data (requires Instagram Graph API)
const fetchInstagramDisasters = async () => {
  try {
    console.log('📱 Fetching Instagram/Facebook disaster data...');
    
    const igToken = process.env.INSTAGRAM_ACCESS_TOKEN;
    if (!igToken) {
      console.warn('⚠️  INSTAGRAM_ACCESS_TOKEN not set. Get from Meta Developers');
      return;
    }

    // This is a placeholder - Instagram API requires proper setup
    console.log('  ℹ️  Instagram integration requires Meta Business Account setup');
  } catch (error) {
    console.error('⚠️  Error with Instagram:', error.message);
  }
};

// YouTube data fetcher
const fetchYouTubeDisasters = async () => {
  try {
    console.log('📱 Fetching YouTube disaster data...');
    
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      console.warn('⚠️  YOUTUBE_API_KEY not set. Get from https://console.cloud.google.com');
      return;
    }

    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        q: 'disaster',
        type: 'video',
        maxResults: 10,
        order: 'date',
        key: apiKey
      },
      timeout: 10000
    });

    let addedCount = 0;
    let videoIdx = 0;
    for (const video of response.data.items) {
      // Spread YouTube videos around San Francisco so they don't all stack
      const latOffset = (videoIdx % 3 - 1) * 0.3;
      const lngOffset = (Math.floor(videoIdx / 3) % 3 - 1) * 0.3;
      videoIdx++;
      const disasterData = {
        title: video.snippet.title,
        description: video.snippet.description,
        category: 'other',
        severity: 2,
        location: { name: 'YouTube', lat: 37.77 + latOffset, lng: -122.4 + lngOffset, country: 'USA', region: 'Video Platform' },
        source: 'YouTube',
        sourceType: 'social_media',
        status: 'active',
        affectedCount: 0,
        reportedAt: new Date(video.snippet.publishedAt),
        tags: ['youtube', 'social-media', 'video'],
        verified: false,
        metadata: {
          videoId: video.id.videoId,
          channelId: video.snippet.channelId,
          thumbnailUrl: video.snippet.thumbnails.default.url,
          platform: 'youtube'
        }
      };

      await Disaster.findOneAndUpdate(
        { 'metadata.videoId': video.id.videoId },
        disasterData,
        { upsert: true, new: true }
      );
      addedCount++;
    }

    console.log(`  📊 Total YouTube videos added: ${addedCount}\n`);
  } catch (error) {
    console.error('⚠️  Error fetching YouTube data:', error.message);
  }
};

// Run all social media fetchers
const fetchAllSocialData = async () => {
  console.log('\n🌐 Fetching disaster data from social platforms...\n');
  await fetchDisasterNews();
  await fetchTwitterDisasters();
  await fetchInstagramDisasters();
  await fetchYouTubeDisasters();
  console.log('✨ Social media data fetch complete!\n');
};

module.exports = { 
  fetchAllSocialData, 
  fetchDisasterNews, 
  fetchTwitterDisasters, 
  fetchInstagramDisasters,
  fetchYouTubeDisasters
};
