import "@testing-library/jest-dom/vitest";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import * as suncalc from "suncalc";
import { Sundial } from "./App";

describe("Sundial", () => {
  it("renders daylight and nighttime illumination colors accurately using suncalc v2 degree altitudes", () => {
    const boston = { latitude: 42.3601, longitude: -71.0589 };
    const day = new Date("2026-06-21T16:00:00Z"); // near solar noon in Boston (~71° altitude)
    const times = suncalc.getTimes(day, boston.latitude, boston.longitude);
    const noonMs = times.solarNoon!.getTime();

    const { container: noonContainer } = render(
      <Sundial location={boston} date={noonMs} />
    );
    const paths = noonContainer.querySelectorAll("svg.SundialDisplay path");
    expect(paths.length).toBe(72);

    // Sun indicator circle is the last <circle> in the SVG; at solar noon (>6° altitude) it should be full daytime yellow
    const circles = noonContainer.querySelectorAll("svg.SundialDisplay circle");
    const sunMarker = circles[circles.length - 1];
    expect(sunMarker?.getAttribute("fill")).toBe("rgb(252,223,3)");

    // 12 hours after solar noon (solar midnight, <-6° altitude) should be full nighttime dark blue
    const { container: midnightContainer } = render(
      <Sundial location={boston} date={noonMs + 12 * 60 * 60 * 1000} />
    );
    const midnightCircles = midnightContainer.querySelectorAll(
      "svg.SundialDisplay circle"
    );
    const midnightMarker = midnightCircles[midnightCircles.length - 1];
    expect(midnightMarker?.getAttribute("fill")).toBe("rgb(20,15,97)");
  });

  it("handles polar summer dates where civil dawn and dusk are null", () => {
    const svalbard = { latitude: 78.2232, longitude: 15.6267 };
    const solsticeMs = new Date("2026-06-21T12:00:00Z").getTime();

    const { container } = render(
      <Sundial location={svalbard} date={solsticeMs} />
    );
    expect(container.querySelector("svg.SundialDisplay")).toBeInTheDocument();
    // Only the solar noon tick line renders when dawn/dusk are null
    expect(container.querySelectorAll("svg.SundialDisplay line").length).toBe(1);
  });
});
