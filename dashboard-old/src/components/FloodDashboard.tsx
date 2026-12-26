"use client";

import SainikImg from "../../assets/sainik.png";
import Image from "next/image";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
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
import { EvacuationRequest, Language, RequestStatus } from "@/lib/types";
import { tx, formatDigits } from "@/lib/utils";

const initialRequests: EvacuationRequest[] = [
  {
    id: 1,
    location: "Riverside East · Zone 4",
    contact: "+1 (415) 555-0182",
    people: 4,
    time: "2 min ago",
    status: "Pending",
  },
  {
    id: 2,
    location: "Mill Creek · Zone 2",
    contact: "+1 (415) 555-0147",
    people: 2,
    time: "8 min ago",
    status: "Pending",
  },
  {
    id: 3,
    location: "Lowland Park · Zone 7",
    people: 6,
    time: "14 min ago",
    status: "Pending",
  },
  {
    id: 4,
    location: "Old Town · Zone 3",
    people: 1,
    time: "21 min ago",
    status: "Pending",
  },
  {
    id: 5,
    location: "Harbor Road · Zone 1",
    contact: "+1 (415) 555-0129",
    people: 3,
    time: "32 min ago",
    status: "Dispatched",
  },
];

const series = {
  "Water level 01": {
    current: "4.82",
    unit: "m",
    change: "+0.34 m",
    rising: true,
    color: "blue",
    points: [
      30, 28, 34, 32, 42, 38, 48, 43, 52, 48, 61, 57, 68, 63, 77, 70, 84, 80,
      93,
    ],
  },
  "Water level 02": {
    current: "3.16",
    unit: "m",
    change: "+0.18 m",
    rising: true,
    color: "orange",
    points: [
      32, 35, 30, 38, 36, 43, 40, 48, 42, 53, 50, 58, 55, 64, 61, 72, 69, 77,
      82,
    ],
  },
  "Water flow · Main channel": {
    current: "286",
    unit: "m³/s",
    change: "−12 m³/s",
    rising: false,
    color: "blue",
    points: [
      78, 72, 75, 68, 73, 65, 70, 59, 62, 55, 61, 50, 54, 48, 52, 43, 47, 40,
      36,
    ],
  },
};

type SeriesName = keyof typeof series;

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
  name,
  icon: Icon,
  language,
}: {
  title: string;
  name: SeriesName;
  icon: typeof Droplets;
  language: Language;
}) {
  const metric = series[name];
  const localizedName =
    language === "ne"
      ? (
          {
            "Water level 01": "पानीको सतह · ०१",
            "Water level 02": "पानीको सतह · ०२",
            "Water flow · Main channel": "पानीको बहाव · मुख्य नहर",
          } as unknown as Record<SeriesName, string>
        )[name]
      : name;
  // const location = localizedName.split("·")[1].trim();
  return (
    <section className="chart-card" aria-label={tx(language, title)}>
      <div className="chart-head">
        <div className="chart-icon">
          <Icon size={17} />
        </div>
        <div className="chart-title">
          <h3>{tx(language, title)}</h3>
          <span>
            {tx(language, "Live gauge")} · {"TEST"}
          </span>
        </div>
        <button
          className="icon-button"
          aria-label={`${tx(language, "More options for")} ${tx(language, title)}`}
        >
          <ChevronDown size={16} />
        </button>
      </div>
      <div className="chart-reading">
        <strong>
          {formatDigits(metric.current, language)}
          <small>
            {" "}
            {language === "ne"
              ? metric.unit === "m"
                ? "मि."
                : "घनमि./से."
              : metric.unit}
          </small>
        </strong>
        <span className={metric.rising ? "trend rising" : "trend falling"}>
          {metric.rising ? (
            <ArrowUpRight size={14} />
          ) : (
            <ArrowDownRight size={14} />
          )}{" "}
          {language === "ne"
            ? (
                {
                  "+0.34 m": "+०.३४ मि.",
                  "+0.18 m": "+०.१८ मि.",
                  "−12 m³/s": "−१२ घनमि./से.",
                } as Record<string, string>
              )[metric.change]
            : metric.change}
        </span>
      </div>
      <div className="chart-plot">
        <div className="chart-grid">
          <span>{language === "ne" ? "६ मि." : "6m"}</span>
          <span>{language === "ne" ? "४ मि." : "4m"}</span>
          <span>{language === "ne" ? "२ मि." : "2m"}</span>
          <span>{language === "ne" ? "०" : "0"}</span>
        </div>
        <Sparkline
          points={metric.points}
          color={metric.color as "blue" | "orange"}
          id={name.replaceAll(" ", "-").replaceAll("·", "")}
          language={language}
        />
        <div className="chart-times">
          <span>{language === "ne" ? "०६:००" : "06:00"}</span>
          <span>{language === "ne" ? "०९:००" : "09:00"}</span>
          <span>{language === "ne" ? "१२:००" : "12:00"}</span>
          <span>{tx(language, "Now")}</span>
        </div>
      </div>
      <div className="chart-foot">
        <span>
          <i
            className={
              metric.color === "orange" ? "legend-dot orange" : "legend-dot"
            }
          />
          {localizedName}
        </span>
        <span>{tx(language, "Updated just now")}</span>
      </div>
    </section>
  );
}

function PredictionPanel({ language }: { language: Language }) {
  return (
    <section className="prediction-panel" aria-labelledby="prediction-title">
      <div className="prediction-top">
        <div className="prediction-label">
          <span className="pulse-dot" /> {tx(language, "LIVE PREDICTION")}
        </div>
        <span className="model-tag">
          {tx(language, "MODEL CONFIDENCE")}{" "}
          <strong>{language === "ne" ? "९४%" : "94%"}</strong>
        </span>
      </div>
      <div className="prediction-content">
        <div className="prediction-copy">
          <div className="prediction-status">
            <span className="warning-icon">
              <AlertTriangle size={23} />
            </span>
            <span>{tx(language, "HIGH FLOOD RISK")}</span>
          </div>
          <h2 id="prediction-title">
            {language === "ne" ? (
              tx(language, "Flooding expected in 28–35 minutes")
            ) : (
              <>
                Flooding expected
                <br className="desktop-break" /> in <em>28–35 minutes</em>
              </>
            )}
          </h2>
          <p>
            {tx(
              language,
              "Water is rising rapidly across the North Fork basin. Low-lying areas should begin evacuation now.",
            )}
          </p>
        </div>
        <div className="countdown">
          <span>{tx(language, "ESTIMATED ARRIVAL")}</span>
          <strong>{language === "ne" ? "००:३१" : "00:31"}</strong>
          <small>{tx(language, "minutes")}</small>
        </div>
      </div>
      <div className="prediction-bottom">
        <div>
          <MapPin size={15} /> {tx(language, "North Fork Basin")}{" "}
          <span className="divider-dot">·</span>{" "}
          {tx(language, "Riverside district")}
        </div>
        <div className="prediction-update">
          <Clock3 size={14} /> {tx(language, "Updated 42 seconds ago")}
        </div>
      </div>
    </section>
  );
}

function EvacuationRequests({
  requests,
  onUpdate,
  language,
}: {
  requests: EvacuationRequest[];
  onUpdate: (id: number, status: RequestStatus) => void;
  language: Language;
}) {
  const pending = requests.filter((request) => request.status === "Pending");
  const [filter, setFilter] = useState<
    "All requests" | "Pending" | "Dispatched" | "Resolved"
  >("All requests");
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
                    <span>
                      <UsersIcon /> {formatDigits(request.people, language)}{" "}
                      {tx(language, request.people === 1 ? "person" : "people")}
                    </span>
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
                  {tx(language, request.time)}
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

function UsersIcon() {
  return (
    <span className="people-icon" aria-hidden="true">
      ●●
    </span>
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
  const [requests, setRequests] = useState(initialRequests);
  const [mobileNav, setMobileNav] = useState(false);
  const pendingCount = useMemo(
    () => requests.filter((request) => request.status === "Pending").length,
    [requests],
  );
  const updateRequest = (id: number, status: RequestStatus) =>
    setRequests((current) =>
      current.map((request) =>
        request.id === id ? { ...request, status } : request,
      ),
    );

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
            <strong>{tx(language, "North Fork Basin")}</strong>
            <small>{tx(language, "California, US")}</small>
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
                {language === "ne"
                  ? ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"][
                      pendingCount
                    ]
                  : pendingCount}
              </span>
            )}
          </button>
        </nav>
        <div className="sidebar-spacer" />

        <div className="station-card">
          <span className="station-live">
            <i /> {tx(language, "ALL STATIONS ONLINE")}
          </span>
          <strong>{language === "ne" ? "१२ / १२" : "12 / 12"}</strong>
          <small>{tx(language, "Monitoring stations reporting")}</small>
          <div className="station-bars">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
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
              <i /> {tx(language, "SYSTEM OPERATIONAL")}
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
              {tx(language, "MON, DEC 14")} <b>·</b> {tx(language, "12:42 PM")}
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
              <button className="date-select">
                <span className="calendar-glyph">▦</span>{" "}
                {tx(language, "Last 6 hours")} <ChevronDown size={15} />
              </button>
            </div>
            <PredictionPanel language={language} />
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
                title="Water level"
                name="Water level 01"
                icon={Droplets}
                language={language}
              />
              <LevelChart
                title="Water level"
                name="Water level 02"
                icon={Droplets}
                language={language}
              />
              <div className="col-span-2">
                <LevelChart
                  title="Water flow"
                  name="Water flow · Main channel"
                  icon={Waves}
                  language={language}
                />
              </div>
            </div>
            <section className="basin-note">
              <span>
                <AlertTriangle size={17} />
              </span>
              <p>
                <strong>{tx(language, "Action recommended")}</strong> —{" "}
                {tx(
                  language,
                  "Activate evacuation protocols for low-lying areas along the North Fork.",
                )}
              </p>
              <button onClick={() => setActivePage("requests")}>
                {tx(language, "View requests")} <ArrowUpRight size={15} />
              </button>
            </section>
            <footer className="page-footer">
              <span>{tx(language, "RIVERWATCH FLOOD INTELLIGENCE")}</span>
              <span>
                {tx(language, "Data refreshes every 60 seconds")} <i />{" "}
                {tx(language, "Secure operations network")}
              </span>
            </footer>
          </div>
        ) : (
          <EvacuationRequests
            requests={requests}
            onUpdate={updateRequest}
            language={language}
          />
        )}
      </main>
    </div>
  );
}
