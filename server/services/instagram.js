export async function fetchInstagramEmbed(url) {
  try {
    const response = await fetch(`https://api.instagram.com/oembed/?url=${encodeURIComponent(url)}`);
    if (response.ok) {
      const data = await response.json();
      return {
        title: data.title,
        thumbnail_url: data.thumbnail_url,
        author_name: data.author_name
      };
    }
  } catch (err) {
    // console.error('Error fetching from Instagram:', err);
  }

  return {
    title: 'Instagram Post',
    thumbnail_url: '',
    author_name: ''
  };
}
