// Yalnız test: tüm giden ağ çağrılarını engeller (Resend, Anthropic, Shopier vb. gerçek servislere HİÇ gidilmez).
// Kullanım: node --import ./tests/yardim/ag-kapali.mjs --test tests/fabrika-*.test.mjs
const engelle = async (url) => { throw new Error("AG_KAPALI: test sırasında dış ağ çağrısı engellendi: " + String(url && url.url || url).slice(0, 80)); };
globalThis.fetch = engelle;
for (const k of Object.keys(process.env)) if (/RESEND|ANTHROPIC|SHOPIER|CLAUDE_API|CLOUDFLARE_API_TOKEN/i.test(k)) delete process.env[k];
