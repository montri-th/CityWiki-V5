import { Component } from "react";

const COPY = {
  page: {
    th: {
      title: "หน้านี้แสดงไม่ครบ",
      body: "มีบางส่วนของหน้าทำงานผิดพลาด จึงหยุดไว้เพื่อไม่ให้แสดงข้อมูลที่ไม่ครบถ้วน ลองโหลดใหม่อีกครั้ง",
      action: "โหลดหน้านี้ใหม่",
    },
    en: {
      title: "This page did not render completely",
      body: "Part of this page failed, so it stopped rather than show you an incomplete record. Try reloading.",
      action: "Reload this page",
    },
  },
  section: {
    th: {
      title: "ส่วนนี้แสดงไม่ได้",
      body: "ส่วนอื่นของหน้ายังใช้งานได้ตามปกติ",
      action: null,
    },
    en: {
      title: "This section could not be displayed",
      body: "The rest of the page still works normally.",
      action: null,
    },
  },
};

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    const { label = "app" } = this.props;
    // Surfaced for the WebGL regression harness and for browser-console triage.
    console.error(`[citywiki:${label}] render boundary caught`, error, info?.componentStack);
    this.props.onError?.(error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const variant = this.props.variant === "section" ? "section" : "page";
    const copy = COPY[variant][this.props.lang === "en" ? "en" : "th"];
    return (
      <div className={`citywiki-error-boundary is-${variant}`} role="alert" data-error-boundary={this.props.label || variant}>
        <p className="citywiki-error-boundary-title">{copy.title}</p>
        <p className="citywiki-error-boundary-body">{copy.body}</p>
        {copy.action ? (
          <button type="button" onClick={() => window.location.reload()}>
            {copy.action}
          </button>
        ) : null}
      </div>
    );
  }
}
