import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/language/language-provider";
import { Link } from "@tanstack/react-router";
import {
  TransformWrapper,
  TransformComponent,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import {
  ArrowLeft,
  ArrowRight,
  ScanLine,
  Network,
  Globe2,
  Search,
  Plus,
  Minus,
  RotateCcw,
  Maximize,
  Minimize,
  Layers3,
  Map,
  X,
  ExternalLink,
  LocateFixed,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FullscreenToggle, LivingAtmosphere } from "@/components/motion";
// Bundled locally in public/campus/ so the campus page has no external asset host dependency.
const PLAN_IMAGE = "/campus/kirkuk-second-floor.webp";
const ORIGINAL_PLAN_IMAGE = "/campus/kirkuk-original-plan.jpg";
import {
  campusRooms,
  findCampusRooms,
  PLAN_WIDTH,
  PLAN_HEIGHT,
  type CampusRoom,
} from "./campus-data";
import "@/campus.css";

export function DigitalCampus() {
  const { language, toggleLanguage } = useLanguage();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CampusRoom | null>(null);
  const [hovered, setHovered] = useState<CampusRoom | null>(null);
  const [perspective, setPerspective] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const transformRef = useRef<ReactZoomPanPinchRef>(null);
  const explorerRef = useRef<HTMLDivElement>(null);
  const ar = language === "ar";
  const rooms = findCampusRooms(query);
  const motionTime = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500;
  useEffect(() => {
    const onFullscreen = () => setFullscreen(document.fullscreenElement === explorerRef.current);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);
  const focusRoom = (room: CampusRoom) => {
    setSelected(room);
    setHovered(null);
    const wrapper = explorerRef.current?.querySelector(".react-transform-wrapper");
    const svg = explorerRef.current?.querySelector<SVGSVGElement>(".campus-overlay");
    if (!wrapper || !svg) return;
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    const plane = explorerRef.current?.querySelector<HTMLElement>(".campus-plan-plane");
    const originX = plane?.offsetLeft ?? 0;
    const originY = plane?.offsetTop ?? 0;
    const scale = 2.2;
    void transformRef.current?.setTransform(
      wrapper.clientWidth / 2 - (originX + (room.center[0] / PLAN_WIDTH) * width) * scale,
      wrapper.clientHeight / 2 - (originY + (room.center[1] / PLAN_HEIGHT) * height) * scale,
      scale,
      motionTime(),
      "easeOut",
    );
  };
  const reset = () => {
    setSelected(null);
    setHovered(null);
    void transformRef.current?.resetTransform(motionTime());
  };
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (explorerRef.current?.requestFullscreen)
        await explorerRef.current.requestFullscreen();
      else setFullscreen((value) => !value);
    } catch {
      setFullscreen((value) => !value);
    }
    setTimeout(() => {
      void transformRef.current?.centerView(1, motionTime());
    }, 100);
  };
  const tooltipRoom = hovered;
  return (
    <div className="campus-page" dir={ar ? "rtl" : "ltr"}>
      <LivingAtmosphere activeSection="campus" />
      <header className="campus-header">
        <Button asChild variant="ghost" className="campus-brand">
          <Link to="/" dir="ltr">
            <Network />
            TEAMMATE <span>AI</span>
          </Link>
        </Button>
        <span className="campus-header-label" dir="ltr">
          CAMPUS / KIRKUK
        </span>
        <div className="campus-header-actions">
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              {ar ? <ArrowRight /> : <ArrowLeft />}
              {ar ? "الرئيسية" : "Back home"}
            </Link>
          </Button>
          <Button
            variant="quiet"
            size="sm"
            onClick={toggleLanguage}
            aria-label={ar ? "Switch to English" : "التبديل إلى العربية"}
          >
            <Globe2 />
            {ar ? "EN" : "AR"}
          </Button>
          <FullscreenToggle language={language} />
        </div>
      </header>
      <main className="campus-main">
        <div className="campus-heading">
          <div>
            <div className="campus-eyebrow">
              <span className="campus-status-dot" />
              {ar ? "الحرم الرقمي · كركوك" : "DIGITAL TWIN CAMPUS · KIRKUK"}
            </div>
            <h1>{ar ? "الحرم الرقمي — الطابق الثاني" : "DIGITAL CAMPUS — SECOND FLOOR"}</h1>
            <p>
              {ar
                ? "الكلية التقنية الهندسية للحاسوب والذكاء الاصطناعي / كركوك"
                : "Technical Engineering College for Computer and Artificial Intelligence / Kirkuk"}
            </p>
          </div>
          <div className="campus-floor-tag" dir="ltr">
            <span>LEVEL</span>
            <strong>02</strong>
            <span>26 LOCATIONS</span>
          </div>
        </div>
        <div className="campus-workspace">
          <div
            ref={explorerRef}
            className={`campus-explorer ${fullscreen ? "is-fullscreen" : ""} ${perspective ? "is-perspective" : ""} ${drawing ? "is-drawing" : ""}`}
          >
            <div className="campus-map-topbar">
              <span>
                <ScanLine size={16} />
                {ar ? "مخطط الطابق الثاني" : "SECOND FLOOR PLAN"}
              </span>
              <div className="campus-view-modes" aria-label={ar ? "وضع العرض" : "View mode"}>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-pressed={!perspective}
                  onClick={() => setPerspective(false)}
                >
                  <Map />
                  2D
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-pressed={perspective}
                  onClick={() => setPerspective(true)}
                >
                  <Layers3 />
                  {ar ? "منظور" : "Perspective"}
                </Button>
              </div>
            </div>
            <div className="campus-map-stage" dir="ltr">
              <TransformWrapper
                ref={transformRef}
                initialScale={1}
                minScale={0.65}
                maxScale={5}
                centerOnInit
                limitToBounds={false}
                wheel={{ step: 0.002 }}
                panning={{ suppressClickAfterPan: true }}
                doubleClick={{ disabled: true }}
                onTransform={(_, state) => setZoom(state.scale)}
              >
                <TransformComponent
                  wrapperClass="campus-transform-wrapper"
                  contentClass="campus-transform-content"
                >
                  <div className="campus-plan-plane">
                    <img
                      className="campus-plan-image"
                      src={PLAN_IMAGE}
                      alt={
                        ar
                          ? "مخطط الطابق الثاني الأصلي للكلية التقنية الهندسية في كركوك"
                          : "Original second floor architectural drawing of the Technical Engineering College in Kirkuk"
                      }
                      width="1146"
                      height="872"
                      fetchPriority="high"
                      draggable={false}
                    />
                    <svg
                      className="campus-overlay"
                      viewBox={`0 0 ${PLAN_WIDTH} ${PLAN_HEIGHT}`}
                      aria-label={ar ? "مواقع الغرف" : "Room locations"}
                    >
                      {campusRooms.map((room) => (
                        <g
                          key={room.number}
                          className={`campus-room ${selected?.number === room.number ? "is-selected" : ""} ${hovered?.number === room.number ? "is-hovered" : ""}`}
                        >
                          <polygon points={room.boundary} className="campus-room-boundary" />
                          <g
                            className="campus-hotspot"
                            role="button"
                            tabIndex={0}
                            aria-label={`${room.number} ${room.code} ${ar ? room.ar : room.en}`}
                            aria-pressed={selected?.number === room.number}
                            data-room={room.number}
                            onMouseEnter={() => setHovered(room)}
                            onMouseLeave={() => setHovered(null)}
                            onFocus={() => setHovered(room)}
                            onBlur={() => setHovered(null)}
                            onClick={() => focusRoom(room)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                focusRoom(room);
                              }
                            }}
                          >
                            <polygon points={room.boundary} className="campus-room-hit" />
                            <circle
                              cx={room.center[0]}
                              cy={room.center[1]}
                              r="13"
                              className="campus-marker-ring"
                            />
                            <circle
                              cx={room.center[0]}
                              cy={room.center[1]}
                              r="10"
                              className="campus-marker"
                            />
                            <text
                              x={room.center[0]}
                              y={room.center[1]}
                              dy=".35em"
                              textAnchor="middle"
                            >
                              {room.number}
                            </text>
                          </g>
                        </g>
                      ))}
                    </svg>
                  </div>
                </TransformComponent>
              </TransformWrapper>
              <div className="campus-scan" aria-hidden="true" />
              <div className="campus-map-corner top-left" aria-hidden="true" />
              <div className="campus-map-corner bottom-right" aria-hidden="true" />
              {tooltipRoom && (
                <div className="campus-map-tooltip" dir={ar ? "rtl" : "ltr"} role="tooltip">
                  <strong dir="ltr">
                    {String(tooltipRoom.number).padStart(2, "0")} / {tooltipRoom.code}
                  </strong>
                  <span>{ar ? tooltipRoom.ar : tooltipRoom.en}</span>
                </div>
              )}
              <div className="campus-map-controls">
                <Button
                  size="icon"
                  variant="quiet"
                  title={ar ? "تكبير" : "Zoom in"}
                  aria-label={ar ? "تكبير" : "Zoom in"}
                  onClick={() => {
                    void transformRef.current?.zoomIn(0.3, motionTime());
                  }}
                >
                  <Plus />
                </Button>
                <span className="campus-zoom-value">{Math.round(zoom * 100)}%</span>
                <Button
                  size="icon"
                  variant="quiet"
                  title={ar ? "تصغير" : "Zoom out"}
                  aria-label={ar ? "تصغير" : "Zoom out"}
                  onClick={() => {
                    void transformRef.current?.zoomOut(0.3, motionTime());
                  }}
                >
                  <Minus />
                </Button>
                <Button
                  size="icon"
                  variant="quiet"
                  title={ar ? "إعادة العرض" : "Reset view"}
                  aria-label={ar ? "إعادة العرض" : "Reset view"}
                  onClick={reset}
                >
                  <RotateCcw />
                </Button>
                <Button
                  size="icon"
                  variant="quiet"
                  title={ar ? "ملء الشاشة" : "Fullscreen"}
                  aria-label={ar ? "ملء الشاشة" : "Fullscreen"}
                  onClick={() => {
                    void toggleFullscreen();
                  }}
                >
                  {fullscreen ? <Minimize /> : <Maximize />}
                </Button>
              </div>
              {fullscreen && selected && (
                <div className="campus-fullscreen-selection" dir={ar ? "rtl" : "ltr"}>
                  <strong dir="ltr">{selected.code}</strong>
                  <span>{ar ? selected.ar : selected.en}</span>
                </div>
              )}
            </div>
            <div className="campus-map-bottom">
              <span>
                <span className="campus-status-dot" />
                {selected
                  ? `${String(selected.number).padStart(2, "0")} / ${selected.code}`
                  : ar
                    ? "٢٦ موقعاً موثقاً"
                    : "26 DOCUMENTED LOCATIONS"}
              </span>
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={drawing}
                onClick={() => setDrawing(!drawing)}
              >
                {ar ? "ألوان الرسم الأصلي" : "Original drawing colors"}
              </Button>
            </div>
            {perspective && (
              <div className="campus-approximation" role="status">
                {ar
                  ? "منظور بصري تقريبي للرسم ثنائي الأبعاد — لا يمثل ارتفاعات أو أبعاداً ثلاثية الأبعاد مقاسة."
                  : "Visual perspective approximation of the 2D drawing — not measured 3D heights or dimensions."}
              </div>
            )}
          </div>
          <aside className="campus-sidebar">
            <section
              className={`campus-inspector ${selected ? "has-selection" : ""}`}
              aria-live="polite"
            >
              <div className="campus-inspector-head">
                <span>{ar ? "معلومات الموقع" : "LOCATION INTELLIGENCE"}</span>
                {selected && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={ar ? "إلغاء التحديد" : "Clear selection"}
                    onClick={() => setSelected(null)}
                  >
                    <X />
                  </Button>
                )}
              </div>
              {selected ? (
                <>
                  <div className="campus-room-identity" dir="ltr">
                    <span>{String(selected.number).padStart(2, "0")}</span>
                    <strong>{selected.code}</strong>
                  </div>
                  <h2 dir="rtl" lang="ar">
                    {selected.ar}
                  </h2>
                  {!ar && <p>{selected.en}</p>}
                  <dl>
                    <div>
                      <dt>{ar ? "الطابق" : "Floor"}</dt>
                      <dd>{ar ? "الثاني" : "Second"}</dd>
                    </div>
                    <div>
                      <dt>{ar ? "المصدر" : "Source"}</dt>
                      <dd>{ar ? "دليل المخطط الأصلي" : "Original plan legend"}</dd>
                    </div>
                  </dl>
                  <Button
                    variant="quiet"
                    className="campus-focus-button"
                    onClick={() => focusRoom(selected)}
                  >
                    <LocateFixed />
                    {ar ? "التركيز على الموقع" : "Focus location"}
                  </Button>
                </>
              ) : (
                <div className="campus-empty-inspector">
                  <LocateFixed size={30} />
                  <h2>{ar ? "الطابق الثاني" : "Second floor"}</h2>
                  <p>
                    {ar
                      ? "الكلية التقنية الهندسية · كركوك"
                      : "Technical Engineering College · Kirkuk"}
                  </p>
                  <span dir="ltr">SOURCE-VERIFIED / 26</span>
                </div>
              )}
            </section>
            <section className="campus-directory">
              <div className="campus-directory-heading">
                <h2>{ar ? "دليل المواقع" : "Room directory"}</h2>
                <span>{rooms.length} / 26</span>
              </div>
              <div className="campus-search">
                <Search size={17} />
                <input
                  aria-label={
                    ar ? "البحث بالرمز أو الرقم أو الاسم" : "Search by code, number or name"
                  }
                  placeholder={ar ? "الرمز، الرقم أو اسم الغرفة…" : "Code, number or room name…"}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query && (
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={ar ? "مسح البحث" : "Clear search"}
                    onClick={() => setQuery("")}
                  >
                    <X size={14} />
                  </Button>
                )}
              </div>
              <div className="campus-room-list">
                {rooms.map((room) => (
                  <Button
                    key={room.number}
                    variant="ghost"
                    className={`campus-directory-room ${selected?.number === room.number ? "is-selected" : ""}`}
                    onClick={() => focusRoom(room)}
                    aria-pressed={selected?.number === room.number}
                  >
                    <span className="campus-directory-number" dir="ltr">
                      {String(room.number).padStart(2, "0")}
                    </span>
                    <span className="campus-directory-copy">
                      <strong dir="ltr">{room.code}</strong>
                      <span dir={ar ? "rtl" : "ltr"}>{ar ? room.ar : room.en}</span>
                      {!ar && (
                        <small dir="rtl" lang="ar">
                          {room.ar}
                        </small>
                      )}
                    </span>
                    <ChevronRight size={13} />
                  </Button>
                ))}
                {rooms.length === 0 && (
                  <p className="campus-no-results">
                    {ar ? "لا توجد مواقع مطابقة" : "No matching locations"}
                  </p>
                )}
              </div>
            </section>
          </aside>
        </div>
        <div className="campus-source-band">
          <div>
            <ScanLine size={20} />
            <span>
              <strong>{ar ? "المخطط المعماري الأصلي" : "The original architectural source"}</strong>
              <small>
                {ar
                  ? "ترقيم الغرف والرموز والأسماء من دليل الصورة المرفقة."
                  : "Room numbers, codes and Arabic names transcribed from the uploaded legend."}
              </small>
            </span>
          </div>
          <Button asChild variant="quiet" size="sm">
            <a href={ORIGINAL_PLAN_IMAGE} target="_blank" rel="noreferrer">
              <ExternalLink />
              {ar ? "عرض المصدر" : "View source"}
            </a>
          </Button>
        </div>
      </main>
      <footer className="campus-footer" dir="ltr">
        © 2026 TEAMMATE AI. All Rights Reserved. Co-Founded, Created, Designed & Developed by
        Mohammed Tareq & Mumin Mohammed.
      </footer>
    </div>
  );
}
