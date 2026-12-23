# Playwright Basic Session

Creates a dynamic NexaLayer Session, waits for it to become active, launches Playwright through the returned proxy, reports telemetry, reads health, and terminates the Session in cleanup.

By default this example uses `NEXALAYER_PROVISIONING_MODE=existing` to attach a resource already configured for the account, without placing another order. Eligible new accounts may receive up to $1 in trial credit, subject to availability — sign up at https://www.nexalayer.net/ and check your balance before ordering. Trial accounts must use `dynamic_2` with quantity ≤ 0.2; this example’s purchase defaults are sized for funded accounts. If you recharged and want NexaLayer to buy a new resource, set the value to `purchase`; that may incur a charge.

```bash
npm ci
npx playwright install chromium
cp .env.example .env
# Edit .env and fill NEXALAYER_API_KEY
npm start
```

Use Node 22. Run `npm test` for offline checks without an API key. After activation the script fetches credentials into memory and opens a temporary relay on 127.0.0.1. Only run on a trusted host. Set NEXALAYER_TARGET_URL to a page you own or have permission to test. A successful HTTP response alone does not verify the exit country. The purchase example requests quantity 1. Do not use it for trial credit.

The example loads `.env` automatically. Do not commit the file or print the returned proxy URL because both contain credentials.

The example automatically lists `/products?type=dynamic` and picks the first available product unless `NEXALAYER_PRODUCT_NO` is set.

中文说明：先运行 `npm ci` 和 `npx playwright install chromium`。会话就绪后单独获取凭据，仅由本机回环中继向上游认证。浏览器只连接本机中继。请在可信环境中运行，目标页面需自有或已获授权。示例会自动读取 `.env`、查询 dynamic 产品，不硬编码旧产品号，并在 `finally` 中执行 Telemetry、Health 和 Terminate。默认 `existing` 会复用已配置的账号资源，避免重复下单或扣费。符合条件的新账户可能获得最高 $1 试用额度（以实际发放为准），请在 https://www.nexalayer.net/ 注册，下单前核对余额；试用需使用 `dynamic_2` 且 quantity ≤ 0.2，本示例的较大 quantity 面向已充值账户。自行充值并购买新资源时改为 `purchase`。请勿提交 `.env`，也不要打印包含凭据的完整代理 URL。
