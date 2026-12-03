import * as B from "./_bindings";
import { File } from "./_fs";
import { strAddr, strSize, toUtf8 } from "./_memory";

export enum Color {
  /** No color (100% transparency). */
  None = 0,
  /** Black color: #1A1C2C. */
  Black = 1,
  /** Purple color: #5D275D. */
  Purple = 2,
  /** Red color: #B13E53. */
  Red = 3,
  /** Orange color: #EF7D57. */
  Orange = 4,
  /** Yellow color: #FFCD75. */
  Yellow = 5,
  /** Light green color: #A7F070. */
  LightGreen = 6,
  /** Green color: #38B764. */
  Green = 7,
  /** Dark green color: #257179. */
  DarkGreen = 8,
  /** Dark blue color: #29366F. */
  DarkBlue = 9,
  /** Blue color: #3B5DC9. */
  Blue = 10,
  /** Light blue color: #41A6F6. */
  LightBlue = 11,
  /** Cyan color: #73EFF7. */
  Cyan = 12,
  /** White color: #F4F4F4. */
  White = 13,
  /** Light gray color: #94B0C2. */
  LightGray = 14,
  /** Gray color: #566C86. */
  Gray = 15,
  /** Dark gray color: #333C57. */
  DarkGray = 16,
}

@final
export class RGB {
  r: i8;
  g: i8;
  b: i8;

  constructor(r_: i8, g_: i8, b_: i8) {
    this.r = r_;
    this.g = g_;
    this.b = b_;
  }

  static new(r: i8, g: i8, b: i8): RGB {
    return new RGB(r, g, b);
  }
}

@final
export class Point {
  x: i32;
  y: i32;

  constructor(x_: i32, y_: i32) {
    this.x = x_;
    this.y = y_;
  }

  static new(x: i32, y: i32): Point {
    return new Point(x, y);
  }
}

@final
export class LineStyle {
  color: Color;
  width: i32;

  constructor(c: Color, w: i32) {
    this.color = c;
    this.width = w;
  }

  static new(c: Color, w: i32): LineStyle {
    return new LineStyle(c, w);
  }
}

@final
export class Style {
  fillColor: Color;
  strokeColor: Color;
  strokeWidth: i32;

  constructor(fc: Color, sc: Color, w: i32) {
    this.fillColor = fc;
    this.strokeColor = sc;
    this.strokeWidth = w;
  }

  /** Create a shape style filled with a color and without a stroke. */
  static solid(c: Color): Style {
    return new Style(c, Color.None, 0);
  }

  /** Create a shape style with a stroke and no fill color (transparent body). */
  static outlined(c: Color, w: i32): Style {
    return new Style(Color.None, c, w);
  }

  static new(fill: Color, stroke: Color, strokeWidth: i32): Style {
    return new Style(fill, stroke, strokeWidth);
  }
}

@final
export class Size {
  width: i32;
  height: i32;

  constructor(w: i32, h: i32) {
    this.width = w;
    this.height = h;
  }

  static new(w: i32, h: i32): Size {
    return new Size(w, h);
  }
}

@final
export class Angle {
  private r: f32;

  constructor(r: f32) {
    this.r = r;
  }

  /** Make an angle in radians where TAU (doubled PI) is the full circle. */
  static fromRadians(r: f32): Angle {
    return new Angle(r);
  }

  /** Make an angle in degrees where 360.0 is the full circle. */
  static fromDegrees(d: f32): Angle {
    const r = (d * f32(Math.PI)) / 180.0;
    return new Angle(r);
  }

  radians(): f32 {
    return this.r;
  }

  degrees(): f32 {
    return (this.r * 180.0) / f32(Math.PI);
  }
}

@final
export class Image {
  readonly _raw: ArrayBuffer;

  constructor(raw: ArrayBuffer) {
    this._raw = raw;
  }

  /** Create a new empty image of the given size.
   *
   * The given color is used as the transparency color.
   * if [Color.None] is given, then the image will not have transparency
   * and it will be filled with [Color.Black] by default.
   *
   * Use [setCanvas] (or [withCanvas]) and the drawing functions
   * to fill the newly created image.
   */
  static new(s: Size, transp: Color): Image {
    const headerSize = 4;
    const bodySize = (s.width * s.height) / 2;
    const raw = new Uint8Array(headerSize + bodySize);
    const t = transp - 1;
    raw[0] = 0x22; // magic number
    raw[1] = u8(s.width); // width
    raw[2] = u8(s.width >> 8); // width
    raw[3] = t; // transparency
    if (t != 255 && t != 0) {
      for (let i = 4; i < raw.length; i++) {
        raw[i] = t;
      }
    }
    return new Image(raw);
  }

  static fromFile(file: File): Image {
    return new Image(file.toArrayBuffer());
  }

  sub(p: Point, s: Size): SubImage {
    return new SubImage(this._raw, p, s);
  }
}

@final
export class SubImage {
  readonly _raw: ArrayBuffer;
  point: Point;
  size: Size;

  constructor(r: ArrayBuffer, p: Point, s: Size) {
    this._raw = r;
    this.point = p;
    this.size = s;
  }
}

@final
export class Font {
  readonly _raw: ArrayBuffer;

  constructor(raw: ArrayBuffer) {
    this._raw = raw;
  }

  static fromFile(file: File): Font {
    return new Font(file.toArrayBuffer());
  }
}

/** Fill the whole frame with the given color. */
export function clearScreen(c: Color): void {
  B.clear_screen(c);
}

/** Horizontally flip the image currently rendered on the screen.
 *
 * Most commonly used together with [setCanvas] to flip images (sprites).
 */
export function flipX(): void {
  B.flip_x();
}

/** Vertically flip the image currently rendered on the screen.
 *
 * Most commonly used together with [setCanvas] to flip images (sprites).
 */
export function flipY(): void {
  B.flip_y();
}

/** Set a color value in the palette. */
export function setColor(c: Color, v: RGB): void {
  B.set_color(c, v.r, v.g, v.b);
}

/** Replace a color on the screen/canvas with another color.
 *
 * Only affects pixels currently present on the screen.
 * Does not affect future drawing operations or the color palette.
 */
export function replaceColor(c1: Color, c2: Color): void {
  B.replace_color(c1, c2);
}

/** Swap two colors on the screen/canvas.
 *
 * Only affects pixels currently present on the screen.
 * Does not affect future drawing operations or the color palette.
 */
export function swapColors(c1: Color, c2: Color): void {
  B.swap_colors(c1, c2);
}

/** Set a single point (1 pixel if scaling is 1) on the frame. */
export function drawPoint(p: Point, c: Color): void {
  B.draw_point(p.x, p.y, c);
}

/** Draw a straight line from point a to point b. */
export function drawLine(a: Point, b: Point, s: LineStyle): void {
  B.draw_line(a.x, a.y, b.x, b.y, s.color, s.width);
}

/** Draw a rectangle filling the given bounding box. */
export function drawRect(p: Point, b: Size, s: Style): void {
  B.draw_rect(p.x, p.y, b.width, b.height, s.fillColor, s.strokeColor, s.strokeWidth);
}

/** Draw a rectangle with rounded corners. */
export function drawRoundedRect(p: Point, b: Size, corner: Size, s: Style): void {
  B.draw_rounded_rect(
    p.x,
    p.y,
    b.width,
    b.height,
    corner.width,
    corner.height,
    s.fillColor,
    s.strokeColor,
    s.strokeWidth,
  );
}

/** Draw a circle with the given diameter. */
export function drawCircle(p: Point, d: i32, s: Style): void {
  B.draw_circle(p.x, p.y, d, s.fillColor, s.strokeColor, s.strokeWidth);
}

/** Draw an ellipse (oval). */
export function drawEllipse(p: Point, b: Size, s: Style): void {
  B.draw_ellipse(p.x, p.y, b.width, b.height, s.fillColor, s.strokeColor, s.strokeWidth);
}

/** Draw a triangle. */
export function drawTriangle(a: Point, b: Point, c: Point, s: Style): void {
  B.draw_triangle(
    a.x,
    a.y,
    b.x,
    b.y,
    c.x,
    c.y,
    s.fillColor,
    s.strokeColor,
    s.strokeWidth,
  );
}

/** Draw an arc. */
export function drawArc(p: Point, d: i32, start: Angle, sweep: Angle, s: Style): void {
  B.draw_arc(
    p.x,
    p.y,
    d,
    start.radians(),
    sweep.radians(),
    s.fillColor,
    s.strokeColor,
    s.strokeWidth,
  );
}

/** Draw a sector. */
export function drawSector(p: Point, d: i32, start: Angle, sweep: Angle, s: Style): void {
  B.draw_sector(
    p.x,
    p.y,
    d,
    start.radians(),
    sweep.radians(),
    s.fillColor,
    s.strokeColor,
    s.strokeWidth,
  );
}

export function drawText(t: string, f: Font, p: Point, c: Color): void {
  let utf8 = toUtf8(t);
  B.draw_text(
    strAddr(utf8),
    strSize(utf8),
    strAddr(f._raw),
    strSize(f._raw),
    p.x,
    p.y,
    c,
  );
}

/** Render an image at the given point. */
export function drawImage(i: Image, p: Point): void {
  let buf = i._raw;
  B.draw_image(strAddr(buf), strSize(buf), p.x, p.y);
}

export function drawSubImage(i: SubImage, p: Point): void {
  B.draw_sub_image(
    strAddr(i._raw),
    strSize(i._raw),
    p.x,
    p.y,
    i.point.x,
    i.point.y,
    i.size.width,
    i.size.height,
  );
}

export function drawSubTile(i: SubImage, p: Point, s: Size): void {
  B.draw_sub_tile(
    strAddr(i._raw),
    strSize(i._raw),
    p.x,
    p.y,
    s.width,
    s.height,
    i.point.x,
    i.point.y,
    i.size.width,
    i.size.height,
  );
}

export function drawNineSlice(i: SubImage, p: Point, s: Size): void {
  B.draw_nine_slice(
    strAddr(i._raw),
    strSize(i._raw),
    p.x,
    p.y,
    s.width,
    s.height,
    i.point.x,
    i.point.y,
    i.size.width,
    i.size.height,
  );
}

/** Render a QR code for the given text. */
export function drawQr(t: string, p: Point, black: Color, white: Color): void {
  let utf8 = toUtf8(t);
  B.draw_qr(strAddr(utf8), strSize(utf8), p.x, p.y, black, white);
}

/** Run the function with all drawing operations being executed on the canvas. */
export function withCanvas(i: Image, f: () => void): void {
  setCanvas(i);
  f();
  unsetCanvas();
}

/** Set the target image for all subsequent drawing operations. */
export function setCanvas(i: Image): void {
  B.set_canvas(strAddr(i._raw), strSize(i._raw));
}

/** Make all subsequent drawing operations target the screen instead of a canvas.
 *
 * Cancels the effect of [setCanvas].
 */
export function unsetCanvas(): void {
  B.unset_canvas();
}
