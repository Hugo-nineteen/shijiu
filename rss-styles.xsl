<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="UTF-8"/>
<xsl:template match="/">
<html lang="zh-CN">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title><xsl:value-of select="rss/channel/title"/></title>
<style>
body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans SC",sans-serif;background:#0a1830;color:#eef3fb;line-height:1.7}
main{max-width:720px;margin:0 auto;padding:48px 22px 64px}
h1{font-size:32px;line-height:1.25;margin:0 0 10px}
.sub{color:#c4d4ea;margin:0 0 18px}
.hint{background:#12294d;border:1px solid #2b4a7d;border-radius:18px;padding:16px 18px;color:#dbe7fa}
.hint code{color:#a9bcff;word-break:break-all}
article{border-top:1px solid #2b4a7d;padding:22px 2px}
article h2{font-size:20px;margin:0 0 6px}
article h2 a{color:#eef3fb;text-decoration:underline;text-decoration-color:#4a6da8;text-underline-offset:4px}
.meta{color:#a9bcff;font-size:13px;margin:0 0 8px}
p{margin:0}
@media (prefers-color-scheme:light){body{background:#eef5fc;color:#14213a}.sub{color:#42536b}.hint{background:#fff;border-color:#c3d5ee;color:#2c425f}.hint code{color:#3f5fd0}article{border-color:#c3d5ee}article h2 a{color:#14213a;text-decoration-color:#9db8dd}.meta{color:#3f5fd0}}
</style>
</head>
<body>
<main>
<h1><xsl:value-of select="rss/channel/title"/></h1>
<p class="sub"><xsl:value-of select="rss/channel/description"/></p>
<p class="hint">这是 RSS 订阅源。把这个地址粘贴到你的阅读器里，新分享会自动送到：<br/><code>https://hugo-nineteen.github.io/shijiu/feed.xml</code></p>
<xsl:for-each select="rss/channel/item">
<article>
<h2><a href="{link}"><xsl:value-of select="title"/></a></h2>
<p class="meta"><xsl:value-of select="category"/> · <xsl:value-of select="pubDate"/></p>
<p><xsl:value-of select="description"/></p>
</article>
</xsl:for-each>
</main>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
