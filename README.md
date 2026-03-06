# Ikon Squad Pack 组队小程序

WeChat Mini Program for organizing Ikon Pass Squad Pack group purchases (26/27 season).

Squad Pack: 5 people aged 23-28 buy Ikon Base Passes together at **$750/person** (saving $199 each vs. the $949 individual price). One person purchases all 5 and distributes promo codes.

## Features

- **组队大厅**: Browse open groups looking for members
- **发起组队**: Create a new group (creator auto-joins)
- **加入队伍**: Join with age 23-28 self-declaration
- **队伍详情**: View members (max 5), status, group chat/notes
- **满员通知**: System notification when 5th person joins
- **分享邀请**: Share group to WeChat friends/groups
- **我的队伍**: View groups you created or joined

## Tech Stack

- WeChat Mini Program (小程序)
- WeChat Cloud Development (云开发) - no separate server needed
- Cloud Functions for business logic
- Cloud Database for data storage

## Project Structure

```
├── project.config.json          # WeChat DevTools project config
├── miniprogram/
│   ├── app.js / app.json / app.wxss   # App entry
│   ├── utils/util.js            # Shared utilities
│   ├── images/                  # Icons and images
│   └── pages/
│       ├── index/               # Home - group listing
│       ├── create/              # Create new group
│       ├── detail/              # Group detail + chat
│       └── my/                  # My groups
└── cloudfunctions/
    ├── createGroup/             # Create group + auto-join creator
    ├── joinGroup/               # Join group with validation
    ├── getGroups/               # List open groups
    ├── getMyGroups/             # List user's groups
    ├── getGroupDetail/          # Get group detail + send messages
    └── onGroupFull/             # Full/purchased notifications
```

## Setup Instructions

### Prerequisites

1. [WeChat DevTools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) installed
2. A WeChat Mini Program AppID (register at [mp.weixin.qq.com](https://mp.weixin.qq.com))

### Steps

1. **Open project in WeChat DevTools**
   - Open DevTools -> Import Project
   - Select this project directory
   - Enter your AppID in the AppID field

2. **Update AppID**
   - Edit `project.config.json`, replace `YOUR_APPID_HERE` with your actual AppID

3. **Enable Cloud Development**
   - In DevTools, click the "Cloud Development" (云开发) button in the toolbar
   - Create a new cloud environment, note the environment ID

4. **Update Cloud Environment ID**
   - Edit `miniprogram/app.js`, replace `YOUR_CLOUD_ENV_ID` with your cloud environment ID

5. **Create Database Collection**
   - In the Cloud Development console, go to Database (数据库)
   - Create a collection named `groups`
   - Set permissions to "all users can read, only creator can write" (所有用户可读，仅创建者可写)
   - Or for more flexibility: "all users can read and write" during development

6. **Deploy Cloud Functions**
   - In DevTools, right-click each folder under `cloudfunctions/`
   - Select "Upload and Deploy: Cloud Install Dependencies" (上传并部署：云端安装依赖)
   - Deploy all 6 cloud functions: `createGroup`, `joinGroup`, `getGroups`, `getMyGroups`, `getGroupDetail`, `onGroupFull`

7. **Configure Subscription Messages (Optional)**
   - In the WeChat MP admin console, go to Subscribe Messages (订阅消息)
   - Create a template for group full notification
   - Update the `YOUR_TEMPLATE_ID` in `cloudfunctions/onGroupFull/index.js`

8. **Run and Test**
   - Click "Compile" (编译) in DevTools to preview
   - Test on simulator and real device using "Preview" (预览)

### Database Security Rules

For production, set the `groups` collection security rules:

```json
{
  "read": true,
  "write": "doc._openid == auth.openid || !doc._openid"
}
```

This allows anyone to read groups but only the creator to modify their own groups (cloud functions bypass this with admin permissions).

## Data Model

### groups collection

| Field     | Type     | Description                      |
|-----------|----------|----------------------------------|
| name      | string   | Group name                       |
| note      | string   | Optional note                    |
| creator   | string   | Creator's openId                 |
| status    | string   | `open` / `full` / `purchased`    |
| members   | array    | Array of member objects (max 5)  |
| messages  | array    | Group chat messages (max 50)     |
| createdAt | date     | Creation timestamp               |
| updatedAt | date     | Last update timestamp            |

### Member object (embedded in members array)

| Field     | Type   | Description       |
|-----------|--------|-------------------|
| openId    | string | WeChat openId     |
| nickname  | string | Display name      |
| avatarUrl | string | Avatar URL        |
| joinedAt  | date   | Join timestamp    |

## Design

- Color palette: Navy (#1A5276), Blue (#2E86C1), Sky (#5DADE2), White (#F0F4F8)
- Ski/mountain theme with gradient headers
- Chinese language UI throughout
- Clean card-based layout with smooth interactions
