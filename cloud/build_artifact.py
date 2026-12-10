#!/usr/bin/env python3
"""把 ../index.html 轉成 claude.ai 版頁面（artifact）：去掉 PWA 設定、加上下載與雲端同步。
用法：python3 cloud/build_artifact.py <輸出.html>
發布時要一起帶 fonts/ 資料夾，capabilities = {db:{}, user:{}, downloads:true}。"""
import re,sys,os
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
src=open(os.path.join(root,'index.html'),encoding='utf-8').read()
head=open(os.path.join(root,'cloud','shim_head.js'),encoding='utf-8').read()
cloud=open(os.path.join(root,'cloud','cloud.js'),encoding='utf-8').read()
style=re.search(r'<style>.*?</style>',src,re.S).group(0)
body=re.search(r'<body>(.*)</body>',src,re.S).group(1)
# 主程式 script 之前先放下載／localStorage 補丁；最後一個 </script> 之後放雲端同步
body=body.replace('<script>','<script>\n'+head+'\n</script>\n<script>',1)
# 拿掉 PWA 註冊（claude.ai 版不需要）
body=re.sub(r"if\('serviceWorker' in navigator[^\n]*\n",'',body)
i=body.rfind('</script>')
body=body[:i]+'</script>\n<script>\n'+cloud+'\n</script>'+body[i+len('</script>'):]
out=('<title>記帳幫手 雲端版</title>\n'
 '<meta name="claude:search" content="個人記帳網頁：像聊天一樣打「午餐120」就記帳，有月結表、繳費狀態、薪資、負債、儲蓄與情境模擬。資料同步到登入者的 claude.ai 帳號，手機和電腦共用同一份。也像記帳 App、家計簿、Excel 月結表。">\n'
 +style+'\n'+body+'\n')
open(sys.argv[1],'w',encoding='utf-8').write(out)
print(len(out))
