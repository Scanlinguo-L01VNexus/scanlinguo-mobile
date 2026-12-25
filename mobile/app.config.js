// Doi may chu khi chay thu, khong can sua app.json:
//   PowerShell: $env:API_URL="http://localhost:3000"; npx expo start --web --clear
// Khong dat API_URL thi dung apiUrl trong app.json (may chu Render) - build APK van tro ve Render.
module.exports = ({ config }) => ({
  ...config,
  extra: { ...config.extra, apiUrl: process.env.API_URL || config.extra.apiUrl },
});
