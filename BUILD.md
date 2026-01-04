# Build Instructions

## Development Mode

Run the app in development mode with hot-reload:

```bash
npm run electron:dev
```

This will:
1. Start Vite dev server on http://localhost:5173
2. Launch Electron window
3. Enable hot module replacement
4. Open DevTools automatically

## Production Build

Build the app for distribution:

```bash
npm run electron:build
```

This will:
1. Compile TypeScript
2. Bundle with Vite
3. Create Electron executable
4. Output to `release/` folder

## Build for Specific Platform

### Windows
```bash
npm run electron:build -- --win
```

Output: `release/TodoApp Setup.exe`

### macOS
```bash
npm run electron:build -- --mac
```

Output: `release/TodoApp.dmg`

### Linux
```bash
npm run electron:build -- --linux
```

Output: `release/TodoApp.AppImage`

## Configuration

Build settings are in `package.json` under `build` key:

```json
{
  "build": {
    "appId": "com.todo.app",
    "productName": "TodoApp",
    "files": ["dist/**/*", "dist-electron/**/*"],
    "win": {
      "target": ["nsis"]
    }
  }
}
```

## Troubleshooting

### Build Errors

1. **Node version**: Use Node.js 16 or higher
2. **Clean install**: Delete `node_modules` and `package-lock.json`, then run `npm install`
3. **Cache issues**: Clear Vite cache with `npx vite clean`

### Runtime Errors

1. **White screen**: Check browser console for errors
2. **Missing dependencies**: Run `npm install` again
3. **Port conflicts**: Change port in vite.config.ts

## File Structure After Build

```
release/
├── TodoApp Setup.exe       # Windows installer
├── TodoApp.dmg             # macOS disk image
├── TodoApp.AppImage        # Linux AppImage
└── [platform]-unpacked/    # Unpacked files
```

## Testing the Build

1. Build the app: `npm run electron:build`
2. Navigate to `release/` folder
3. Run the installer for your platform
4. Test all features in production mode

## Distribution

To distribute your app:

1. Build for target platforms
2. Test installers on each platform
3. Create release notes
4. Upload to distribution platform (GitHub Releases, website, etc.)

## Code Signing (Optional)

For production apps, consider code signing:

### Windows
- Get a code signing certificate
- Add to electron-builder config

### macOS
- Get Apple Developer certificate
- Notarize the app

### Linux
- No code signing required

## Updates

To enable auto-updates:

1. Set up update server
2. Configure electron-updater
3. Implement update check on app launch

## Size Optimization

Current build size: ~150-200MB (includes Electron runtime)

To reduce size:
- Use electron-builder compression
- Remove unused dependencies
- Optimize images and assets
- Use tree-shaking

## Performance

The app is optimized for:
- Fast startup (< 2 seconds)
- Smooth animations (60 FPS)
- Low memory usage (< 200MB)
- Efficient state updates

## Support

For build issues:
- Check electron-builder docs
- Review Vite documentation
- Check Node.js version compatibility
- Review package.json scripts

---

**Happy Building! 🚀**
