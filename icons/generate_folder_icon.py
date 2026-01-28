from PIL import Image, ImageDraw
import math
import os

# --- KONFIGURACJA KOLORÓW (COLORS CONFIGURATION) ---
# Format: (R, G, B)

# 1. Light Blue #58ABE2 (Start)
COLOR_START = (88, 171, 226)

# 2. Purple #8D1FBC (End)
COLOR_END   = (141, 31, 188)

# Lista punktów gradientu (Gradient Stops)
GRADIENT_COLORS = [
    COLOR_START,
    COLOR_END
]

DEST_DIR = "/Users/oskar/Documents/folders-for-google-ai-studio/icons"
SIZES = [16, 48, 128]

def cubic_bezier(p0, p1, p2, p3, steps=20):
    points = []
    for i in range(steps + 1):
        t = i / steps
        x = (1-t)**3 * p0[0] + 3*(1-t)**2 * t * p1[0] + 3*(1-t) * t**2 * p2[0] + t**3 * p3[0]
        y = (1-t)**3 * p0[1] + 3*(1-t)**2 * t * p1[1] + 3*(1-t) * t**2 * p2[1] + t**3 * p3[1]
        points.append((x, y))
    return points

def interpolate_color(color1, color2, t):
    """Linearly interpolate between two colors."""
    return (
        int(color1[0] + (color2[0] - color1[0]) * t),
        int(color1[1] + (color2[1] - color1[1]) * t),
        int(color1[2] + (color2[2] - color1[2]) * t)
    )

def get_gradient_color(t, stops):
    """Get color for t (0.0 to 1.0) given a list of stops."""
    if t <= 0: return stops[0]
    if t >= 1: return stops[-1]
    
    n_stops = len(stops)
    # Map t to segment index
    segment_length = 1.0 / (n_stops - 1)
    index = int(t / segment_length)
    
    # Calculate local t within the segment
    local_t = (t - (index * segment_length)) / segment_length
    
    return interpolate_color(stops[index], stops[index+1], local_t)

def generate_icon(size_px=512):
    scale = 4
    w, h = size_px * scale, size_px * scale
    
    def tr(val):
        return val * scale * (size_px / 512)

    # 1. Shape Mask
    mask = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(mask)
    
    poly_points = []
    
    # Path construction
    p_start = (64, 120)
    poly_points.append( (tr(64), tr(120)) )
    
    poly_points.extend([(tr(p[0]), tr(p[1])) for p in cubic_bezier((64, 120), (64, 97.9), (81.9, 80), (104, 80))])
    poly_points.append( (tr(200), tr(80)) )
    poly_points.extend([(tr(p[0]), tr(p[1])) for p in cubic_bezier((200, 80), (215.17, 80), (228.45, 88.08), (235.84, 100.16))])
    poly_points.append( (tr(252.16), tr(126.84)) )
    poly_points.extend([(tr(p[0]), tr(p[1])) for p in cubic_bezier((252.16, 126.84), (255.45, 132.22), (261.25, 135.5), (267.55, 135.5))])
    poly_points.append( (tr(408), tr(135.5)) )
    poly_points.extend([(tr(p[0]), tr(p[1])) for p in cubic_bezier((408, 135.5), (430.09, 135.5), (448, 153.41), (448, 175.5))])
    poly_points.append( (tr(448), tr(392)) )
    poly_points.extend([(tr(p[0]), tr(p[1])) for p in cubic_bezier((448, 392), (448, 414.09), (430.09, 432), (408, 432))])
    poly_points.append( (tr(104), tr(432)) )
    poly_points.extend([(tr(p[0]), tr(p[1])) for p in cubic_bezier((104, 432), (81.909, 432), (64, 414.09), (64, 392))])
    poly_points.append( (tr(64), tr(120)) )

    draw.polygon(poly_points, fill=255)
    
    # 2. Gradient (Multi-stop)
    grad_size = 256
    grad_img = Image.new("RGBA", (grad_size, grad_size))
    pixels = grad_img.load()
    
    for y in range(grad_size):
        for x in range(grad_size):
            t = (x + y) / (2 * grad_size) # 0 to 1 diagonal
            r, g, b = get_gradient_color(t, GRADIENT_COLORS)
            pixels[x, y] = (r, g, b, 255)
            
    grad_img = grad_img.resize((w, h), Image.Resampling.BICUBIC)
    
    # 3. Apply Mask
    final = Image.new("RGBA", (w, h), (0,0,0,0))
    final.paste(grad_img, (0, 0), mask)
    
    # 4. Save
    final = final.resize((size_px, size_px), Image.Resampling.LANCZOS)
    return final

if __name__ == "__main__":
    if not os.path.exists(DEST_DIR):
        os.makedirs(DEST_DIR)
        
    try:
        master = generate_icon(512)
        for s in SIZES:
            out = os.path.join(DEST_DIR, f"icon{s}.png")
            master.resize((s, s), Image.Resampling.LANCZOS).save(out, "PNG")
            print(f"Saved {out}")
    except Exception as e:
        import traceback
        traceback.print_exc()
