"use client";

import SainikImg from "../../assets/sainik.png";
import Image from "next/image";

import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Clock3,
  Droplets,
  MapPin,
  Menu,
  Phone,
  ShieldAlert,
  Waves,
  X,
} from "lucide-react";
import { EvacuationRequest, Language, Reading, RequestStatus } from "@/lib/types";
import { useDashboard } from "@/lib/useDashboard";
import { tx, formatDigits } from "@/lib/utils";

function Sparkline({
  points,
  color,
  id,
  language,
}: {
  points: number[];
  color: "blue" | "orange";
  id: string;
  language: Language;
}) {
  const path = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${(index / (points.length - 1)) * 100} ${100 - point}`,
    )
    .join(" ");
  const fill = `${path} L 100 100 L 0 100 Z`;
  return (
    <svg
      className="sparkline"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      role="img"
      aria-label={tx(language, "Recent measurement trend")}
    >
      <defs>
        <linearGradient id={`fill-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop
            offset="0%"
            className={color === "orange" ? "fill-orange" : "fill-blue"}
            stopOpacity=".18"
          />
          <stop
            offset="100%"
            className={color === "orange" ? "fill-orange" : "fill-blue"}
            stopOpacity="0"
          />
        </linearGradient>
      </defs>
      <path d={fill} fill={`url(#fill-${id})`} />
      <path
        d={path}
        className={color === "orange" ? "line-orange" : "line-blue"}
        fill="none"
        vectorEffect="non-scaling-stroke"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LevelChart({
  title,
  id,
  values,
  max,
  unit,
  color,
  icon: Icon,
  language,
}: {
  title: string;
  id: string;
  values: number[];
  max: number;
  unit: string;
  color: "blue" | "orange";
  icon: typeof Droplets;
  language: Language;
}) {
  const latest = values.at(-1);
  const points = values.map((v) => Math.min(100, Math.max(0, (v / max) * 100)));
  return (
    <section className="chart-card" aria-label={tx(language, title)}>
      <div className="chart-head">
        <div className="chart-icon">
          <Icon size={17} />
        </div>
        <div className="chart-title">
          <h3>{tx(language, title)}</h3>
          <span>{tx(language, "Live gauge")}</span>
        </div>
      </div>
      <div className="chart-reading">
        <strong>
          {latest === undefined
            ? "—"
            : formatDigits(latest.toFixed(unit === "%" ? 0 : 1), language)}
          <small> {unit}</small>
        </strong>
      </div>
      <div className="chart-plot">
        <div className="chart-grid">
          {[1, 2 / 3, 1 / 3, 0].map((f) => (
            <span key={f}>{formatDigits(Math.round(max * f), language)}</span>
          ))}
        </div>
        {points.length > 1 && (
          <Sparkline points={points} color={color} id={id} language={language} />
        )}
      </div>
    </section>
  );
}

function StatusPanel({
  latest,
  online,
  language,
}: {
  latest?: Reading;
  online: boolean;
  language: Language;
}) {
  const status = !online
    ? "NO SENSOR DATA"
    : latest?.flood
      ? "FLOOD DETECTED"
      : "NORMAL";
  return (
    <section className="prediction-panel" aria-live="polite">
      <div className="prediction-top">
        <div className="prediction-label">
          <span className="pulse-dot" /> {tx(language, "LIVE STATUS")}
        </div>
      </div>
      <div className="prediction-content">
        <div className="prediction-copy">
          <div className="prediction-status">
            <span className="warning-icon">
              {status === "NORMAL" ? <Check size={23} /> : <AlertTriangle size={23} />}
            </span>
            <span>{tx(language, status)}</span>
          </div>
          <h2>
            {tx(
              language,
              status === "FLOOD DETECTED"
                ? "Move to higher ground now."
                : status === "NORMAL"
                  ? "River conditions are within safe limits."
                  : "Waiting for the river sensor station.",
            )}
          </h2>
        </div>
      </div>
      <div className="prediction-bottom">
        <div>
          <MapPin size={15} /> {tx(language, "Bhotekoshi")}
        </div>
      </div>
    </section>
  );
}

function EvacuationRequests({
  requests,
  onUpdate,
  language,
  now,
  authorized,
}: {
  now: number;
  authorized: boolean;
  requests: EvacuationRequest[];
  onUpdate: (id: number, status: RequestStatus) => void;
  language: Language;
}) {
  const pending = requests.filter((request) => request.status === "Pending");
  const [filter, setFilter] = useState<
    "All requests" | "Pending" | "Dispatched" | "Resolved"
  >("All requests");
  if (!authorized)
    return (
      <div className="requests-page">
        <div className="empty-state">
          <ShieldAlert size={22} />
          <h2>{tx(language, "Dashboard key needed")}</h2>
          <p>{tx(language, "Open this page with ?key= and your dashboard key.")}</p>
        </div>
      </div>
    );
  const visible =
    filter === "All requests"
      ? requests
      : requests.filter((request) => request.status === filter);
  return (
    <div className="requests-page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">{tx(language, "FIELD OPERATIONS")}</span>
          <h1>{tx(language, "Evacuation requests")}</h1>
          <p>
            {tx(
              language,
              "Coordinate response teams and help residents reach safety.",
            )}
          </p>
        </div>
        <div className="request-count">
          <strong>{formatDigits(pending.length, language)}</strong>
          <span>{tx(language, "need response")}</span>
        </div>
      </div>
      <div className="request-toolbar">
        <div
          className="request-tabs"
          aria-label={
            language === "ne" ? "अनुरोध छान्नुहोस्" : "Filter requests"
          }
        >
          {(["All requests", "Pending", "Dispatched", "Resolved"] as const).map(
            (item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={
                  filter === item ? "request-tab active" : "request-tab"
                }
              >
                {tx(language, item)}
                {item === "Pending" && pending.length > 0 && (
                  <span>{formatDigits(pending.length, language)}</span>
                )}
              </button>
            ),
          )}
        </div>
        <div className="live-label">
          <span className="pulse-dot" /> {tx(language, "Live queue")}
        </div>
      </div>
      <div className="request-list">
        {visible.length ? (
          visible.map((request) => (
            <article className="request-card" key={request.id}>
              <div className="request-main">
                <div className="request-person">
                  <div className="person-line">
                    <span
                      className={`status-label ${request.status.toLowerCase()}`}
                    >
                      {tx(language, request.status)}
                    </span>
                  </div>
                  <div className="request-details">
                    <span>
                      <MapPin size={14} />
                      {tx(language, request.location)}
                    </span>
                    {request.ip && <span>IP {request.ip}</span>}
                    {request.contact ? (
                      <a href={`tel:${request.contact.replace(/[^\d+]/g, "")}`}>
                        <Phone size={13} />
                        {request.contact}
                      </a>
                    ) : (
                      <span className="no-contact">
                        {tx(language, "No contact number")}
                      </span>
                    )}
                  </div>
                </div>
                <span className="request-time">
                  {formatDigits(Math.max(0, Math.floor((now - request.createdAt) / 60000)), language)}{" "}
                  {tx(language, "min ago")}
                </span>
              </div>
              <div className="request-actions">
                {request.status === "Pending" ? (
                  <>
                    <button
                      className="dispatch-button"
                      onClick={() => onUpdate(request.id, "Dispatched")}
                    >
                      <Check size={15} /> {tx(language, "Dispatch help")}
                    </button>
                    <button
                      className="resolve-button"
                      onClick={() => onUpdate(request.id, "Resolved")}
                    >
                      {tx(language, "Mark resolved")}
                    </button>
                  </>
                ) : request.status === "Dispatched" ? (
                  <button
                    className="resolve-button"
                    onClick={() => onUpdate(request.id, "Resolved")}
                  >
                    {tx(language, "Mark resolved")}
                  </button>
                ) : (
                  <span className="resolved-note">
                    <Check size={15} /> {tx(language, "Request resolved")}
                  </span>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <Check size={22} />
            <h2>{tx(language, "All clear")}</h2>
            <p>
              {language === "ne"
                ? `${tx(language, filter)} अनुरोध अहिले छैनन्।`
                : `No ${filter.toLowerCase()} requests right now.`}
            </p>
          </div>
        )}
      </div>
      <p className="privacy-note">
        <ShieldAlert size={15} />{" "}
        {tx(
          language,
          "Resident contact information is only shared with assigned response teams.",
        )}
      </p>
    </div>
  );
}

export function FloodDashboard() {
  const [activePage, setActivePage] = useState<"dashboard" | "requests">(
    "dashboard",
  );
  const [language, setLanguage] = useState<Language>("en");
  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      language === "ne"
        ? "रिभरवाच — बाढी पूर्वानुमान"
        : "Riverwatch — Flood Intelligence";
  }, [language]);
  const [mobileNav, setMobileNav] = useState(false);
  const { now, authorized, readings, requests, connected, updateRequest } =
    useDashboard();
  const latest = readings.at(-1);
  const online = connected && !!latest && now - latest.t < 15000;
  const pendingCount = requests.filter((r) => r.status === "Pending").length;
  const percent = (raw: number) => (raw / 4095) * 100;

  return (
    <div className="dashboard-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Waves size={23} />
          </div>
          <div>
            <strong>RIVERWATCH</strong>
            <span>{tx(language, "EMERGENCY NETWORK")}</span>
          </div>
          <button
            className="mobile-close"
            aria-label={tx(language, "Close menu")}
            onClick={() => setMobileNav(false)}
          >
            <X size={19} />
          </button>
        </div>
        <div className="region-label">{tx(language, "MONITORING REGION")}</div>

        <button className="region-switch">
          <span className="region-pin">
            <MapPin size={15} />
          </span>
          <span>
            <strong>{tx(language, "Bhotekoshi")}</strong>
            <small>{tx(language, "Nepal")}</small>
          </span>
          <ChevronDown size={15} />
        </button>
        <div className="nav-label">{tx(language, "OPERATIONS")}</div>
        <nav
          className="main-nav"
          aria-label={language === "ne" ? "मुख्य नेभिगेसन" : "Main navigation"}
        >
          <button
            className={
              activePage === "dashboard" ? "nav-item active" : "nav-item"
            }
            onClick={() => {
              setActivePage("dashboard");
              setMobileNav(false);
            }}
          >
            <Activity size={18} />
            <span>{tx(language, "Prediction status")}</span>
          </button>
          <button
            className={
              activePage === "requests" ? "nav-item active" : "nav-item"
            }
            onClick={() => {
              setActivePage("requests");
              setMobileNav(false);
            }}
          >
            <ShieldAlert size={18} />
            <span>{tx(language, "Evacuation requests")}</span>
            {pendingCount > 0 && (
              <span className="nav-count">
                {formatDigits(pendingCount, language)}
              </span>
            )}
          </button>
        </nav>
        <div className="sidebar-spacer" />

        <div className="station-card">
          <span className="station-live">
            <i /> {tx(language, online ? "STATION ONLINE" : "STATION OFFLINE")}
          </span>
          <strong>{formatDigits(online ? "1 / 1" : "0 / 1", language)}</strong>
          <small>{tx(language, "Monitoring stations reporting")}</small>
        </div>
        <div className="user-profile">
          <div className="profile-avatar">JD</div>
          <span>
            <strong>Jordan Davis</strong>
            <small>{tx(language, "Emergency coordinator")}</small>
          </span>
          <ChevronDown size={15} />
        </div>
      </aside>
      {mobileNav && (
        <button
          className="sidebar-backdrop"
          aria-label={tx(language, "Close navigation")}
          onClick={() => setMobileNav(false)}
        />
      )}
      <main className="main-content">
        <header className="topbar">
          <div className="text-xl font-title tracking-widest gap-6 font-bold flex items-center">
            <Image src={SainikImg} width={40} height={40} alt="sainik logo" />
            {tx(language, "SAINIK AWASIYA MAHAVIDYALAYA")}
          </div>
          <div></div>
          <div className="topbar-left">
            <button
              className="mobile-menu"
              aria-label={tx(language, "Open menu")}
              onClick={() => setMobileNav(true)}
            >
              <Menu size={20} />
            </button>
            <span className="breadcrumb">{tx(language, "Bhotekoshi")}</span>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">
              {tx(
                language,
                activePage === "dashboard"
                  ? "Prediction status"
                  : "Evacuation requests",
              )}
            </span>
          </div>
          <div className="topbar-right">
            <span className="system-status">
              <i /> {tx(language, connected ? "SYSTEM OPERATIONAL" : "CONNECTION LOST")}
            </span>
            <button
              className="notification-button"
              aria-label={
                language === "ne"
                  ? `${formatDigits(pendingCount, language)} ${tx(language, "pending notifications")}`
                  : `${pendingCount} pending notifications`
              }
              onClick={() => setActivePage("requests")}
            >
              <Bell size={19} />
              {pendingCount > 0 && <i />}
            </button>
            <span className="topbar-date">
              {now > 0 &&
                new Date(now).toLocaleString(language === "ne" ? "ne-NP" : "en-GB", {
                  timeZone: "Asia/Kathmandu",
                  weekday: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
            </span>
            <div
              className="language-switch"
              role="group"
              aria-label={
                language === "ne" ? "भाषा छान्नुहोस्" : "Choose language"
              }
            >
              <button
                type="button"
                aria-pressed={language === "en"}
                className={language === "en" ? "selected" : ""}
                onClick={() => setLanguage("en")}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={language === "ne"}
                className={language === "ne" ? "selected" : ""}
                onClick={() => setLanguage("ne")}
              >
                नेपाली
              </button>
            </div>
          </div>
        </header>
        {activePage === "dashboard" ? (
          <div className="dashboard-page">
            <div className="page-intro">
              <div>
                <h1>{tx(language, "Flood Sensor Data")}</h1>
                <p>
                  {tx(
                    language,
                    "Here's what's happening across your monitoring region.",
                  )}
                </p>
              </div>
            </div>
            <StatusPanel latest={latest} online={online} language={language} />
            <div className="section-heading">
              <div>
                <h2>{tx(language, "Water conditions")}</h2>
                <p>
                  {tx(language, "Live readings from key monitoring stations")}
                </p>
              </div>
              <span className="updated-status">
                <i /> {tx(language, "UPDATED LIVE")}
              </span>
            </div>
            <div className="grid gap-4 grid-cols-2">
              <LevelChart
                title="Water level 01"
                id="level1"
                values={readings.map((r) => percent(r.level1))}
                max={100}
                unit="%"
                color="blue"
                icon={Droplets}
                language={language}
              />
              <LevelChart
                title="Water level 02"
                id="level2"
                values={readings.map((r) => percent(r.level2))}
                max={100}
                unit="%"
                color="orange"
                icon={Droplets}
                language={language}
              />
              <div className="col-span-2">
                <LevelChart
                  title="Water flow"
                  id="flow"
                  values={readings.map((r) => r.flow)}
                  max={6}
                  unit="L/min"
                  color="blue"
                  icon={Waves}
                  language={language}
                />
              </div>
            </div>
            {online && latest?.flood && (
              <section className="basin-note">
                <span>
                  <AlertTriangle size={17} />
                </span>
                <p>
                  <strong>{tx(language, "Action recommended")}</strong> —{" "}
                  {tx(language, "Evacuate low-lying areas near the river.")}
                </p>
                <button onClick={() => setActivePage("requests")}>
                  {tx(language, "View requests")} <ArrowUpRight size={15} />
                </button>
              </section>
            )}
            <footer className="page-footer">
              <span>{tx(language, "RIVERWATCH FLOOD INTELLIGENCE")}</span>
              <span>
                {tx(language, "Data refreshes every 3 seconds")} <i />{" "}
                {tx(language, "Secure operations network")}
              </span>
            </footer>
          </div>
        ) : (
          <EvacuationRequests
            requests={requests}
            now={now}
            authorized={authorized}
            onUpdate={updateRequest}
            language={language}
          />
        )}
      </main>
    </div>
  );
}
