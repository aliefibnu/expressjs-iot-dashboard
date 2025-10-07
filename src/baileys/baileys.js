import { useMultiFileAuthState, makeWASocket, DisconnectReason } from "baileys";
import { Boom } from "@hapi/boom";
import qrcode from "qrcode-terminal";
import pino from "pino";

const targetNumbers = ["6285348847199", "6287761288962", "62895320473569"];

// Singleton
let conn;
let initialized = false;

export async function sendTrashFullAlert() {
  if (!conn) throw new Error("WhatsApp client not initialized");

  const message = {
    text: `
♻️ *INFORMASI TONG SAMPAH* ♻️

🚨 *Status:* PENUH
🗑️ Tong sampah telah mencapai kapasitas maksimal.

━━━━━━━━━━━━━━━
📌 *Tindakan yang disarankan:*
1️⃣ Segera lakukan pengosongan tong sampah.
2️⃣ Pastikan sampah dipilah sesuai kategori.
3️⃣ Hindari menumpuk sampah di sekitar area.

✨ Terima kasih atas kerjasamanya menjaga kebersihan lingkungan.
━━━━━━━━━━━━━━━
_This is an automated message from WA_BOT._
    `.trim(),
    footer: "⚡ WA_BOT - Smart Notification",
    buttons: [
      {
        buttonId: "empty_now",
        buttonText: { displayText: "✅ Sudah Dikosongkan" },
        type: 1,
      },
      {
        buttonId: "remind_later",
        buttonText: { displayText: "⏰ Ingatkan Nanti" },
        type: 1,
      },
      {
        buttonId: "check_status",
        buttonText: { displayText: "📊 Cek Status" },
        type: 1,
      },
    ],
    headerType: 1,
  };

  await Promise.all(
    targetNumbers.map((number) =>
      conn.sendMessage(`${number}@s.whatsapp.net`, message)
    )
  );
}

export async function initWaClient() {
  if (initialized && conn) return conn; // kalau udah ada, jangan bikin lagi

  const { state, saveCreds } = await useMultiFileAuthState("auth_info");

  conn = makeWASocket({
    auth: state,
    browser: ["Alief Ibnu", "WA_BOT", "1.0"],
    logger: pino({ level: "error" }),
  });

  conn.ev.on("creds.update", saveCreds);

  conn.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      qrcode.generate(qr, { small: true });
    }
    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error instanceof Boom &&
        lastDisconnect.error.output.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) {
        console.log("Reconnecting...");
        initWaClient();
      } else {
        initialized = false;
        conn = null;
      }
    } else if (connection === "open") {
      console.log("\x1b[32m%s\x1b[0m", "[Koneksi Berhasil]");
      initialized = true;
    }
  });

  return conn;
}

export async function sendMsg(text) {
  if (!conn) throw new Error("WhatsApp client not initialized");
  await Promise.all(
    targetNumbers.map((number) =>
      conn.sendMessage(`${number}@s.whatsapp.net`, { text })
    )
  );
}
