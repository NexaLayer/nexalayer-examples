# NexaLayer 示例

这些示例面向中文开发者，展示如何用 NexaLayer 托管网络 Session 来接入 Playwright、Python 脚本和自动化任务。

**代理继续使用，代理管理交给 NexaLayer。**

## 场景导航

| 场景 | 示例 | 推荐用户 |
| --- | --- | --- |
| 第一次调用 | [Python Quick Start](./python/quickstart) | 所有人 |
| Playwright | [Playwright 中文 Demo](./playwright/basic-session) | 浏览器自动化 |
| Puppeteer SOCKS5 | [Puppeteer 代理 + 本地 relay](./node/puppeteer-socks5-relay) | `--proxy-server` 与 `createBrowserContext` 隔离 |
| Rebrowser | [Rebrowser (`rebrowser-playwright`) + relay](./node/rebrowser) | Chromium SOCKS5 relay + 地区/时区对齐 |
| Camoufox | [Camoufox 原生 RFC 1929 / persistent relay](./python/camoufox) | Firefox SOCKS5 与 `persistent_context` 排查 |
| 动态代理脚本 | [Dynamic Session](./python/dynamic-session) | 数据采集与短周期任务 |
| 固定网络身份 | [Static Session](./python/static-session) | 合规长期任务 |
| 诊断代理问题 | [Telemetry + Health](./playwright/telemetry-health) | 技术团队 |
| 复现性能数据 | [Benchmark harness](./playwright/benchmark-harness) | 评测者与技术采购方 |

## 设计伙伴示例

浏览器自动化框架和 AI Agent 集成示例：

| 框架 | 示例 | 类型 | 说明 |
| --- | --- | --- | --- |
| Browser Use | [Browser Use + NexaLayer](./python/browser-use) | Python | 仅本地/开源版本 |
| Stagehand | [Stagehand + NexaLayer](./node/stagehand) | Node.js | 仅 LOCAL 环境 |
| Skyvern | [Skyvern + NexaLayer](./python/skyvern) | Python | 仅自托管版本 |
| Midscene.js | [Midscene + NexaLayer](./node/midscene) | Node.js | 基于 Playwright |
| Nanobrowser | [Nanobrowser + NexaLayer](./node/nanobrowser) | Node.js | 本地浏览器 Agent |

这些示例展示：
- 带硬性预算上限的代理会话
- 按健康建议轮换（仅在 API 推荐时轮换）
- 正确上报错误（403/429 事件）
- 本地 SOCKS5 中继配置（用于认证代理）
- 完整的清理模式

**重要**：这些示例仅针对本地/自托管部署，不适用于云托管版本。

## 重要说明

- 创建 Session 可能产生真实费用。
- 符合条件的新账户可能获得最高 $1 试用额度（以实际发放为准）。请在 https://www.nexalayer.net/ 注册，下单前核对余额。试用会话使用 Dynamic Proxy Pool 2（`dynamic_2`），单次最多 0.2 GB；示例中的较大 quantity 面向已充值账户，试用时请自行调整。
- 默认示例使用最小可行配置，并在 `finally` 中清理资源。
- 示例会自动查询可用产品，不硬编码旧产品号。
- 请遵守目标网站条款和适用法律。
- 不要提交 `.env`、API Key、代理凭证、Cookie 或账号密码。

## 快速开始

```bash
cd playwright/basic-session
npm install
cp .env.example .env
# 编辑 .env，填入 NEXALAYER_API_KEY
npm start
```
