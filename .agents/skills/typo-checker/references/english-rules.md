# 영어 오탈자·철자·문법 검수 세부 기준

영어 문장이나 한영 혼용 문서·코드 주석을 검수할 때 필요한 경우에만 참조합니다.

## 1. 빈출 철자 오타 (`오타` / `맞`)
- **자주 틀리는 철자:** `teh`→`the`, `recieve`→`receive`, `seperate`→`separate`, `definately`→`definitely`, `occured`→`occurred`, `untill`→`until`, `wich`→`which`, `becuase`→`because`, `beleive`→`believe`, `adress`→`address`, `necesary`→`necessary`, `accomodate`→`accommodate`, `enviroment`→`environment`, `existance`→`existence`, `goverment`→`government`, `sucessful`→`successful`, `refered`→`referred`, `commited`→`committed`, `calender`→`calendar`, `maintanance`→`maintenance`, `arguement`→`argument`, `buisness`→`business`, `independant`→`independent`, `managment`→`management`, `responsability`→`responsibility`, `developement`→`development`, `conection`→`connection`, `paramater`→`parameter`, `dependant`→`dependent`(명사형/형용사형 문맥 확인).
- **단어 중복 (`오타`):** `the the`, `is is`, `to to` 등 연속 중복 단어.

## 2. 혼동하기 쉬운 어휘 (`맞`)
- `its`(소유격) vs `it's`(`it is` / `it has`)
- `their`(소유격) vs `there`(장소/존재) vs `they're`(`they are`)
- `your`(소유격) vs `you're`(`you are`)
- `affect`(동사: 영향을 미치다) vs `effect`(명사: 결과/효과)
- `then`(시간/순서) vs `than`(비교)
- `lose`(잃다) vs `loose`(느슨한)
- `principal`(주요한/교장) vs `principle`(원칙)
- `compliment`(칭찬) vs `complement`(보완)
- `ensure`(보장하다) vs `insure`(보험에 들다) vs `assure`(안심시키다)

## 3. 띄어쓰기·하이픈 (`띄`)
- `alot`→`a lot`, `aswell`→`as well`, `incase`→`in case`, `infact`→`in fact`, `thankyou`→`thank you`, `everday`→`everyday`(형용사) vs `every day`(부사구: 매일).
- 구두점(`,`, `.`, `:`, `;`, `?`, `!`) 앞 불필요한 공백 제거, 뒤 공백 1칸(줄 끝 제외).
- 괄호 안쪽 불필요한 공백 제거(`( text )`→`(text)`).

## 4. US/UK 일관성 및 고유 표기 대소문자 (`표`)
- **US / UK 혼용:** 한 문서 안에서 미국식(`color`, `analyze`, `organize`, `behavior`, `canceled`, `center`)과 영국식(`colour`, `analyse`, `organise`, `behaviour`, `cancelled`, `centre`)이 섞이면 `확인 필요`로 표시해 통일을 제안합니다(원문의 우세 기준 유지).
- **기술 고유명사 공식 표기:** `github`→`GitHub`, `javascript`→`JavaScript`, `typescript`→`TypeScript`, `macos`→`macOS`, `ios`→`iOS`, `json`→`JSON`(산문), `api`→`API`(산문), `sql`→`SQL`(산문), `url`→`URL`(산문), `openai`→`OpenAI`, `vscode`→`VS Code`. (단, 코드·경로·CLI 명령·식별자 내부 소문자 표기는 보호)

## 5. 문장부호·대소문자 (`부`)
- 문장 시작 단어 및 단독 대명사 `i`→`I` 대문자화.
- 축약형 아포스트로피 누락: `dont`→`don't`, `cant`→`can't`, `wont`→`won't`, `doesnt`→`doesn't`, `isnt`→`isn't`, `didnt`→`didn't`, `youre`→`you're`, `weve`→`we've`.
- 단, 기술 약어의 복수형에는 불필요한 아포스트로피 금지(`API's`→`APIs`, `URL's`→`URLs` — 소유격 제외).

## 6. 명백한 문법 오류 (`문`)
- **관사 `a`/`an`:** 모음 **소리** 앞 `an`(`an hour`, `an API`, `an SQL query`), 자음 **소리** 앞 `a`(`a user`, `a URL`, `a one-time`).
- **수일치(주어-동사):** 3인칭 단수 주어 현재형(`It work`→`It works`, `The script run`→`The script runs`).
- **복수/가산성:** 명백한 오용(`informations`→`information`, `feedbacks`→`feedback`, `equipments`→`equipment`).
- **불규칙 과거형·분사:** `writed`→`written`/`wrote`, `runned`→`ran`, `choosed`→`chose`, `has went`→`has gone`.
