"use client";

import { useState } from "react";
import Chat from "@/components/Chat";
import Settings from "@/components/Settings";
import styles from "./page.module.css";

const NAV = [
  { id: "chat", label: "Chat", icon: "◇", ready: true },
  { id: "agents", label: "Agents", icon: "⬡", ready: false },
  { id: "tools", label: "Tools", icon: "⚒", ready: false },
  { id: "connectors", label: "Connectors", icon: "⚯", ready: false },
];

export default function Home() {
  const [showSettings, setShowSettings] = useState(false);
  const [active, setActive] = useState("chat");

  return (
    <div className={styles.app}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.logo}>◆</span> Nexus
        </div>
        <nav className={styles.nav}>
          {NAV.map((n) => (
            <button
              key={n.id}
              className={`${styles.navItem} ${active === n.id ? styles.navActive : ""}`}
              onClick={() => n.ready && setActive(n.id)}
              disabled={!n.ready}
            >
              <span className={styles.navIcon}>{n.icon}</span>
              {n.label}
              {!n.ready && <span className={styles.soon}>soon</span>}
            </button>
          ))}
        </nav>
        <button className={styles.settingsBtn} onClick={() => setShowSettings(true)}>
          ⚙ Providers &amp; Keys
        </button>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <span className={styles.title}>
            {NAV.find((n) => n.id === active)?.label}
          </span>
          <span className={styles.tag}>AI Command Hub</span>
        </header>
        <div className={styles.content}>
          {active === "chat" && <Chat onNeedKey={() => setShowSettings(true)} />}
        </div>
      </main>

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </div>
  );
}
