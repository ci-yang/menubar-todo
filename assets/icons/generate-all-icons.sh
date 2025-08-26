#!/bin/bash

# To-Do List App - Icon Generation Script
# This script generates all required icon sizes from the master SVG file

echo "🎨 To-Do List Icon Generator"
echo "=============================="
echo ""

# Check for required tools
check_tool() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ $1 is not installed."
        echo "   Installing via Homebrew..."
        brew install $2
    else
        echo "✅ $1 is installed"
    fi
}

echo "Checking dependencies..."
check_tool "rsvg-convert" "librsvg"
check_tool "iconutil" ""  # Built-in on macOS

# Define sizes for app icons
APP_SIZES=(16 32 64 128 256 512 1024)
MENUBAR_SIZES=(16 32)

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}Generating App Icons...${NC}"
echo "------------------------"

# Create output directories if they don't exist
mkdir -p app
mkdir -p menubar
mkdir -p icon.iconset

# Generate app icons from master SVG
for size in "${APP_SIZES[@]}"; do
    echo "  Creating ${size}x${size} app icon..."
    rsvg-convert -w $size -h $size app-icon-master.svg -o app/icon-${size}x${size}.png
    
    # Also create iconset versions with proper naming for iconutil
    case $size in
        16)
            cp app/icon-16x16.png icon.iconset/icon_16x16.png
            ;;
        32)
            cp app/icon-32x32.png icon.iconset/icon_16x16@2x.png
            cp app/icon-32x32.png icon.iconset/icon_32x32.png
            ;;
        64)
            cp app/icon-64x64.png icon.iconset/icon_32x32@2x.png
            ;;
        128)
            cp app/icon-128x128.png icon.iconset/icon_128x128.png
            ;;
        256)
            cp app/icon-256x256.png icon.iconset/icon_128x128@2x.png
            cp app/icon-256x256.png icon.iconset/icon_256x256.png
            ;;
        512)
            cp app/icon-512x512.png icon.iconset/icon_256x256@2x.png
            cp app/icon-512x512.png icon.iconset/icon_512x512.png
            ;;
        1024)
            cp app/icon-1024x1024.png icon.iconset/icon_512x512@2x.png
            ;;
    esac
done

# Create @2x retina version
echo "  Creating 512x512@2x retina icon..."
cp app/icon-512x512.png app/icon-512x512@2x.png

echo ""
echo -e "${BLUE}Generating Menu Bar Icons...${NC}"
echo "-----------------------------"

# Create menu bar icon SVG if it doesn't exist
cat > menubar-template.svg << 'EOF'
<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <!-- Template image for macOS menu bar -->
  <g fill="black">
    <rect x="4" y="8" width="24" height="16" rx="3" fill="none" stroke="black" stroke-width="2"/>
    <path d="M 9 15 L 13 19 L 23 11" stroke="black" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </g>
</svg>
EOF

# Generate menu bar icons
echo "  Creating 16x16 menu bar template..."
rsvg-convert -w 16 -h 16 menubar-template.svg -o menubar/menubarTemplate.png

echo "  Creating 32x32 menu bar template (@2x)..."
rsvg-convert -w 32 -h 32 menubar-template.svg -o menubar/menubarTemplate@2x.png

# Copy to standard naming
cp menubar/menubarTemplate.png menubar/trayTemplate.png
cp menubar/menubarTemplate@2x.png menubar/trayTemplate@2x.png

echo ""
echo -e "${BLUE}Creating ICNS file...${NC}"
echo "---------------------"

# Generate ICNS file for macOS
if [ -d "icon.iconset" ]; then
    iconutil -c icns icon.iconset -o app.icns
    echo -e "${GREEN}✅ Successfully created app.icns${NC}"
    
    # Copy to app directory
    cp app.icns app/
else
    echo "❌ Failed to create ICNS file - iconset directory not found"
fi

echo ""
echo -e "${GREEN}Icon Generation Complete!${NC}"
echo ""
echo "📁 Generated files:"
echo "   • App icons: ./app/icon-*.png"
echo "   • Menu bar icons: ./menubar/*.png"
echo "   • macOS ICNS: ./app.icns"
echo ""
echo "📝 Next steps:"
echo "   1. Copy app.icns to your Electron app resources"
echo "   2. Update electron-builder.yml with icon path"
echo "   3. Use menubar templates for Tray icons"
echo ""

# Cleanup temporary files
rm -f menubar-template.svg

# Optional: Create a preview HTML to view all icons
cat > icon-preview.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>Icon Preview</title>
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; 
            padding: 40px; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        h1 { color: white; text-align: center; }
        .container { 
            background: white; 
            border-radius: 20px; 
            padding: 40px; 
            max-width: 1200px; 
            margin: 0 auto;
            box-shadow: 0 20px 40px rgba(0,0,0,0.2);
        }
        .icon-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); 
            gap: 30px; 
            margin-top: 30px;
        }
        .icon-item { 
            text-align: center;
            padding: 20px;
            border-radius: 10px;
            background: #f5f5f5;
        }
        .icon-item img { 
            max-width: 100%; 
            height: auto;
            margin-bottom: 10px;
        }
        .icon-label { 
            font-size: 12px; 
            color: #666;
            font-family: 'SF Mono', monospace;
        }
        h2 {
            margin-top: 40px;
            margin-bottom: 20px;
            color: #333;
        }
    </style>
</head>
<body>
    <h1>🎨 To-Do List App Icons</h1>
    <div class="container">
        <h2>App Icons</h2>
        <div class="icon-grid">
            <div class="icon-item">
                <img src="app/icon-1024x1024.png" width="128">
                <div class="icon-label">1024×1024</div>
            </div>
            <div class="icon-item">
                <img src="app/icon-512x512.png" width="128">
                <div class="icon-label">512×512</div>
            </div>
            <div class="icon-item">
                <img src="app/icon-256x256.png" width="128">
                <div class="icon-label">256×256</div>
            </div>
            <div class="icon-item">
                <img src="app/icon-128x128.png" width="128">
                <div class="icon-label">128×128</div>
            </div>
            <div class="icon-item">
                <img src="app/icon-64x64.png" width="64">
                <div class="icon-label">64×64</div>
            </div>
            <div class="icon-item">
                <img src="app/icon-32x32.png" width="32">
                <div class="icon-label">32×32</div>
            </div>
            <div class="icon-item">
                <img src="app/icon-16x16.png" width="16">
                <div class="icon-label">16×16</div>
            </div>
        </div>
        
        <h2>Menu Bar Icons</h2>
        <div class="icon-grid">
            <div class="icon-item" style="background: white;">
                <img src="menubar/menubarTemplate.png" width="16">
                <div class="icon-label">16×16 Light</div>
            </div>
            <div class="icon-item" style="background: #333;">
                <img src="menubar/menubarTemplate.png" width="16" style="filter: invert(1);">
                <div class="icon-label">16×16 Dark</div>
            </div>
            <div class="icon-item" style="background: white;">
                <img src="menubar/menubarTemplate@2x.png" width="32">
                <div class="icon-label">32×32 Light</div>
            </div>
            <div class="icon-item" style="background: #333;">
                <img src="menubar/menubarTemplate@2x.png" width="32" style="filter: invert(1);">
                <div class="icon-label">32×32 Dark</div>
            </div>
        </div>
    </div>
</body>
</html>
EOF

echo "📄 Preview page created: icon-preview.html"
echo "   Open in browser to view all generated icons"