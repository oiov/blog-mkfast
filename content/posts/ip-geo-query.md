---
{
  "title": "IP 信息查询接口",
  "slug": "ip-geo-query",
  "description": "快速查询客户端IP信息、指定IP查询位置信息",
  "publishedAt": "2025-08-07T08:37:39.063Z",
  "updatedAt": "2025-08-07T08:54:40Z",
  "categories": [
    "建站"
  ],
  "cover": "/media/80b9d7c3ee542127cdc7.webp",
  "sanityId": "bfd66519-970b-4ca1-909a-9d035961ffc0"
}
---

wr.do 项目中需要根据IP收集访客信息，第三方API要么有限速，要么免费额度可能不够用，自己写一个接口是最方便的。

ip.wr.do 是一个简单易用的IP地址查询工具，帮你快速了解任何IP地址的详细信息。

#### 🚀 如何使用？

##### 查询你的IP地址
1. 直接访问 [ip.wr.do](https://ip.wr.do)
2. 页面会自动显示你当前的IP地址信息

##### 查询其他IP地址
1. 在搜索框中输入要查询的IP地址
2. 点击"查询"按钮或按回车键
3. 立即获取详细信息

#### 📊 你能看到什么信息？

- **IP地址**: 具体的IP地址（支持IPv4和IPv6）
- **地理位置**: 国家、城市、经纬度
- **网络信息**: 运营商（ISP）、自治系统号（ASN）
- **地图定位**: 在交互式地图上显示具体位置
- **时区信息**: 该IP所在地区的时区

### 🔧 API 接口调用

除了网页查询，你还可以直接通过API获取JSON格式的数据。

> 速率限制：200次/分钟

#### 查询指定IP
```
https://ip.wr.do/api/geo?ip=8.8.8.8
```

#### 查询当前客户端IP
```
https://ip.wr.do/api/geo
```

**返回示例：**
```json
{
  "ip": "98.158.95.114",
  "country": "加拿大",
  "countryCode": "CA",
	"location": {
		"latitude": 43.6547,
		"longitude": -79.3623,
	"accuracy_radius": 20
	},
	"accuracy": "medium",
	"source": "MaxMind",
	"ipVersion": "IPv4",
	"as": {
		"number": 15830,
		"name": "Equinix (EMEA) Acquisition Enterprises B.V."
	},
	"registered_country": {
		"code": "US",
		"name": "美国"
	},
	"regions": [
		"安大略",
		"多伦多"
	]
}
```
