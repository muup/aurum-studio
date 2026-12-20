export async function analyzeColors(hex_colors_array) {
  const fallbackResponse = [
    { name: "Classic Neutral", colors: ["#000000", "#FFFFFF"], rule: "neutral", tip: "A timeless, versatile combination." },
    { name: "Safe Bet", colors: ["#333333", "#CCCCCC"], rule: "neutral", tip: "Great for a casual day out." }
  ];

  if (!hex_colors_array || !hex_colors_array.length) {
    return fallbackResponse;
  }

  if (!process.env.GEMINI_API_KEY) {
    return fallbackResponse;
  }

  try {
    const prompt = `Given these clothing colors: ${hex_colors_array.join(', ')}, suggest 3 stylish outfit color combinations using color theory rules. Return JSON array of combos: [{"name":"Combo name","colors":["#hex1","#hex2"],"rule":"complementary|analogous|triadic|neutral","tip":"1-sentence styling tip"}]`;
    
    const payload = {
      contents: [{
        parts: [{ text: prompt }]
      }]
    };
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }
    );
    
    if (!response.ok) {
      console.error('Gemini API Error in color analysis:', await response.text());
      return fallbackResponse;
    }
    
    const data = await response.json();
    let text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (text) {
      try {
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse Gemini JSON:', text);
      }
    }
    
    return fallbackResponse;
  } catch (err) {
    console.error('Error in analyzeColors:', err);
    return fallbackResponse;
  }
}
