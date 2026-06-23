const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default async function handler(req, res) {
  Object.entries(CORS_HEADERS).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const uid = String(req.query.uid || '').trim();
  if (!/^\d{5,12}$/.test(uid)) {
    return res.status(400).json({ error: 'UID ไม่ถูกต้อง' });
  }

  const lang = req.query.lang === 'th' ? 'th' : 'en';

  try {
    const response = await fetch(
      `https://api.mihomo.me/sr_info_parsed/${uid}?lang=${lang}`,
      {
        headers: {
          'User-Agent': 'HSR-Cal-Dmg/1.0 (github.com/CodeCC2/HSR-Cal-Dmg)',
        },
      },
    );

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({
        error: response.status === 404 ? 'ไม่พบ UID นี้' : 'ไม่สามารถดึงข้อมูลได้',
        detail: text.slice(0, 200),
      });
    }

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการเชื่อมต่อ API' });
  }
}
