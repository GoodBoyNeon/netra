export default function LevelChart({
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
  const location = localizedName.split("·")[1].trim();
  return (
    <section className="chart-card" aria-label={tx(language, title)}>
      <div className="chart-head">
        <div className="chart-icon">
          <Icon size={17} />
        </div>
        <div className="chart-title">
          <h3>{tx(language, title)}</h3>
          <span>
            {tx(language, "Live gauge")} · {location}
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
