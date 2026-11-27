# Snow Typing

Snow Manのメンバー名や楽曲名など、40個のことばで遊ぶブラウザー向けタイピングゲームです。

## 遊び方

- 「ゲームスタート」を押して、表示されたことばをローマ字またはひらがな・カタカナで入力します。ローマ字入力では「ん」を「nn」と入力します。
- 制限時間は60秒です。正解3語ごとに残り時間が1秒追加されます。
- 正しい文字ごとに効果音が鳴り、ことばを正解するとオリジナルの雪だるまイラストが画面を落下します。

## GitHub Pagesで公開

`main` ブランチへのpushで `.github/workflows/pages.yml` がサイトをデプロイします。初回のみ、GitHubリポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定してください。

ローカルでは `index.html` をブラウザーで開くだけで遊べます。
