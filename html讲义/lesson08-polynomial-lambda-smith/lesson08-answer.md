# 第8日答案底稿：多项式、λ-矩阵与相抵标准形

范围：教材3.1–3.2，印刷82–93页上半部 / PDF89–100页上半部；课件《矩阵论3》第1–27张。
8道自编/教材改编问答，合计建议100分钟，可分两次完成。题面、最小提示、思路和完整答案与HTML同源。
关键词反馈只作覆盖提示，不能代替对行列操作合法性、计算和证明的逐步检查。

## 即时练习 · 第4题的第一步

第一列为 $(\lambda^2,\lambda+1)^{\mathsf T}$ 时，因为 $\lambda^2-(\lambda-1)(\lambda+1)=1$，执行 $R_1\leftarrow R_1-(\lambda-1)R_2$。这是倍加，可以通过加回 $(\lambda-1)R_2$ 撤销。

## 1. 带余除法与首一最大公因式、最小公倍式（lesson08-q01）

建议用时：12分钟。

在 $P[\lambda]$ 中，设 $f(\lambda)=\lambda^3-1$、$g(\lambda)=\lambda^2-1$。求 $g$ 除 $f$ 的商和余式，判断 $g\mid f$ 是否成立，再求首一最大公因式 $(f,g)$ 与首一最小公倍式 $[f,g]$。写出次数检查和结果核对。

### 最小提示

先消去 $\lambda^3$，再把余式与 $g$ 继续做带余除法。最大公因式、最小公倍式都要规范为首项系数 $1$。

### 解题思路

先写出 $f=qg+r$，检查 $\deg r<\deg g$；余式不为零就不能整除。再用 $g$ 除以 $r$，找首一最大公因式。最小公倍式可由 $fg/(f,g)$ 候选，并核查它确为公倍式且整除任一公倍式。

### 完整解答

第一步：长除法。用首项相除，$\lambda^3/\lambda^2=\lambda$，所以

$$\lambda^3-1-\lambda(\lambda^2-1)=\lambda-1.$$
因此

$$f(\lambda)=\lambda g(\lambda)+(\lambda-1).$$
商 $q(\lambda)=\lambda$，余式 $r(\lambda)=\lambda-1$。次数检查：$\deg r=1<2=\deg g$。因为余式不为零，故 $g\nmid f$。回代检查：$\lambda(\lambda^2-1)+(\lambda-1)=\lambda^3-1$。

第二步：最大公因式。继续相除：

$$g(\lambda)=(\lambda+1)(\lambda-1)+0.$$
$\lambda-1$ 同时整除 $f$ 与 $g$；若 $d$ 是二者任一公因式，则 $d\mid(f-\lambda g)=\lambda-1$。这恰好满足最大公因式的两个条件，且 $\lambda-1$ 首一，故

$$\boxed{(f,g)=\lambda-1}.$$
第三步：最小公倍式。取

$$L(\lambda)=\frac{f(\lambda)g(\lambda)}{\lambda-1}=(\lambda^3-1)(\lambda+1).$$
它首一，并且

$$\frac{L}{f}=\lambda+1,\qquad \frac{L}{g}=\lambda^2+\lambda+1,$$
故为公倍式。为核对“最小”的整除意义，令任一公倍式 $m=fa=gb$。消去非零因子 $\lambda-1$ 后，有

$$ (\lambda^2+\lambda+1)a=(\lambda+1)b. $$
因为 $\lambda^2+\lambda+1=\lambda(\lambda+1)+1$，上式给出

$$a=(\lambda+1)(b-\lambda a).$$
所以 $\lambda+1\mid a$，进而 $L=f(\lambda+1)\mid m$。因此

$$\boxed{[f,g]=(\lambda^3-1)(\lambda+1)}.$$
还可展开为 $\lambda^4+\lambda^3-\lambda-1$，并检查 $\deg(f,g)+\deg[f,g]=1+4=3+2$。这里“最小”指它整除任一公倍式，不能只凭次数较小下结论。

## 2. 多项式矩阵的秩与代入后的秩（lesson08-q02）

建议用时：10分钟。

设 $A(\lambda)=\begin{pmatrix}\lambda&1\\0&\lambda\end{pmatrix}$。（1）按多项式矩阵的秩定义求 $\operatorname{rank}A(\lambda)$，并求数字矩阵 $A(0)$ 的秩；（2）求它在有理函数中形式上得到的逆，判断它是否在 $P[\lambda]$ 中可逆；（3）对任意 $n\ge1$ 阶数字矩阵 $B$，说明特征矩阵 $\lambda I-B$ 为什么满秩，却在多项式矩阵意义下不可逆。

### 最小提示

“子式不为零”是指它不是零多项式。另一个问题是：逆矩阵的每个元素能否仍是多项式？

### 解题思路

先检查 $\det A(\lambda)$ 是否恒为零，再单独代入 $\lambda=0$。用三角矩阵公式或直接乘法求有理函数逆，并检查元素。最后利用 $\det(\lambda I-B)$ 的最高次项与多项式逆的判据。

### 完整解答

（1）先把 $\lambda$ 当文字。

$$\det A(\lambda)=\lambda^2.$$
$\lambda^2$ 不是零多项式，所以存在非零二阶子式；矩阵只有二阶，故 $\operatorname{rank}A(\lambda)=2$。代入 $\lambda=0$ 后，

$$A(0)=\begin{pmatrix}0&1\\0&0\end{pmatrix},\qquad \operatorname{rank}A(0)=1.$$
二者回答的问题不同：前者问子式是否恒等于零，后者问某个固定数字矩阵的秩。

（2）在有理函数中计算。设逆的形式为上三角阵。解 $A(\lambda)X(\lambda)=I$ 得

$$X(\lambda)=\begin{pmatrix}\lambda^{-1}&-\lambda^{-2}\\0&\lambda^{-1}\end{pmatrix}.$$
例如乘积的右上角为 $\lambda(-\lambda^{-2})+\lambda^{-1}=0$，其余对角元均为 $1$，故 $AX=XA=I$。但 $1/\lambda$ 和 $1/\lambda^2$ 都不是多项式，$X\notin P[\lambda]^{2\times2}$。又因为 $\det A=\lambda^2$ 不是非零常数，由教材定理3.2.1，$A(\lambda)$ 在多项式矩阵意义下不可逆。满秩不保证存在多项式逆。

（3）一般特征矩阵。行列式展开中，只有选取每个对角元中的 $\lambda$ 才会出现 $\lambda^n$，其系数为 $1$，所以

$$\det(\lambda I-B)=\lambda^n+\text{次数低于 }n\text{ 的项}.$$
它是 $n$ 次首一多项式，因而不是零多项式，$\operatorname{rank}(\lambda I-B)=n$；由于 $n\ge1$，它也不是常数，所以 $\lambda I-B$ 没有多项式逆。这个满秩结论没有声称每次把 $\lambda$ 代成数字后都满秩。

## 3. 哪些初等变换合法：左乘、右乘与逆（lesson08-q03）

建议用时：12分钟。

对至少有两行、两列的 $\lambda$ 矩阵，判断以下操作是否属于教材定义的初等变换，并说明理由：

$R_1\leftarrow\lambda R_1$；

$R_2\leftarrow R_2+(\lambda^2+1)R_1$；

$R_1\leftarrow R_1/(\lambda-1)$；

$C_1\leftrightarrow C_2$；

$R_1\leftarrow2R_1$。

再对二阶矩阵，写出操作（2）、（4）、（5）的初等矩阵及其逆；另外写出 $C_2\leftarrow C_2+(\lambda^2+1)C_1$ 的右乘矩阵，并用一般二阶矩阵验证行、列操作对应的乘法方向。

### 最小提示

单独乘一行只能乘非零常数；把一行加到另一行时，系数可以是任意多项式。行变换左乘，列变换右乘。

### 解题思路

逐项对照三类操作，不以“碰巧算得出”替代合法性判断。取 $p=\lambda^2+1$，分别在单位矩阵上施行相应操作，再把 $p$ 换成 $-p$、把 $2$ 换成 $1/2$ 得到逆。

### 完整解答

合法性：（1）不合法，$\lambda$ 不是非零常数；逆操作需除以 $\lambda$，不能作为多项式矩阵的初等变换。（2）合法，因为 $\lambda^2+1\in P[\lambda]$，它是把一行的多项式倍加到另一行。（3）不合法，$1/(\lambda-1)$ 不是多项式，也不是非零常数；即使某个具体矩阵这一行恰好每项都能整除 $\lambda-1$，也不能把它当作保持相抵的初等操作。（4）合法，是两列互换。（5）合法，因为 $2\in P$ 是非零常数，逆操作为乘 $1/2$。

初等矩阵及其逆。令 $p=\lambda^2+1$。操作（2）为左乘

$$E=\begin{pmatrix}1&0\\p&1\end{pmatrix},\qquad E^{-1}=\begin{pmatrix}1&0\\-p&1\end{pmatrix}.$$
操作（4）为右乘

$$S=\begin{pmatrix}0&1\\1&0\end{pmatrix},\qquad S^{-1}=S.$$
操作（5）为左乘

$$D=\begin{pmatrix}2&0\\0&1\end{pmatrix},\qquad D^{-1}=\begin{pmatrix}1/2&0\\0&1\end{pmatrix}.$$
它们的行列式依次为 $1,-1,2$，都是非零常数。直接相乘可检查 $EE^{-1}=SS^{-1}=DD^{-1}=I$。

验证乘法方向。对 $M=\begin{pmatrix}a&b\\c&d\end{pmatrix}$，有

$$EM=\begin{pmatrix}a&b\\c+pa&d+pb\end{pmatrix}.$$
这正是 $R_2\leftarrow R_2+pR_1$。要实现 $C_2\leftarrow C_2+pC_1$，应右乘

$$Q=\begin{pmatrix}1&p\\0&1\end{pmatrix},\qquad Q^{-1}=\begin{pmatrix}1&-p\\0&1\end{pmatrix},$$
$$MQ=\begin{pmatrix}a&b+pa\\c&d+pc\end{pmatrix}.$$
这里 $E$ 的 $p$ 在 $(2,1)$ 位置，$Q$ 的 $p$ 在 $(1,2)$ 位置。只记“行左列右”还不够，必须检查是哪一行加到哪一行、哪一列加到哪一列。

## 4. 用带余除法制造常数主元（lesson08-q04）

建议用时：12分钟。

只用合法初等变换，把

$$A(\lambda)=\begin{pmatrix}\lambda^2&0\\\lambda+1&\lambda\end{pmatrix}$$化为 Smith 标准形，写出每步行列操作、全部中间矩阵与不变因子，并检查首一性、整除链和行列式。

### 最小提示

先做多项式带余除法：$\lambda^2=(\lambda-1)(\lambda+1)+1$。把这个余数 $1$ 放到左上角。

### 解题思路

先做 $R_1\leftarrow R_1-(\lambda-1)R_2$ 得到常数主元 $1$。用它消去第一列下方元素，再用列变换消去第一行右侧元素，最后核对 Smith 标准形的三个条件。

### 完整解答

第一步：取余降次。做 $R_1\leftarrow R_1-(\lambda-1)R_2$。左上角变成 $\lambda^2-(\lambda-1)(\lambda+1)=1$，右上角变成 $-(\lambda-1)\lambda=-\lambda^2+\lambda$，故

$$A\cong\begin{pmatrix}1&-\lambda^2+\lambda\\\lambda+1&\lambda\end{pmatrix}.$$
第二步：清第一列。做 $R_2\leftarrow R_2-(\lambda+1)R_1$。右下角为

$$\lambda-(\lambda+1)(-\lambda^2+\lambda)=\lambda^3,$$
所以

$$A\cong\begin{pmatrix}1&-\lambda^2+\lambda\\0&\lambda^3\end{pmatrix}.$$
第三步：清第一行。做 $C_2\leftarrow C_2+(\lambda^2-\lambda)C_1$，得到

$$\boxed{A\cong\operatorname{diag}(1,\lambda^3)}.$$
以上每一步都是将某一行或列的多项式倍加到另一行或列，没有除以非恒定多项式。两个非零对角元均首一，且 $1\mid\lambda^3$，故已是 Smith 标准形，不变因子为

$$d_1(\lambda)=1,\qquad d_2(\lambda)=\lambda^3.$$
检查：原矩阵 $\det A=\lambda^2\cdot\lambda=\lambda^3$；三次倍加都不改变行列式，最终行列式 $1\cdot\lambda^3$ 与原式一致。又因 $\lambda^3$ 不是零多项式，原矩阵与终点的秩均为 $2$。

## 5. 已经对角化为何仍未完成 Smith 化简（lesson08-q05）

建议用时：12分钟。

设 $B(\lambda)=\operatorname{diag}(\lambda,\lambda+1)$。说明它为什么还不是 Smith 标准形，并只用合法初等变换求其 Smith 标准形与不变因子。不能只给出对角元的乘积。

### 最小提示

检查 $\lambda\mid(\lambda+1)$ 是否成立。两项之差是 $1$，可先把两行相加，再用列相减制造常数主元。

### 解题思路

先在同一行中出现 $\lambda$ 和 $\lambda+1$，相减得到 $1$。把 $1$ 换到左上角，再清掉它所在行列的其他项；最后用乘 $-1$ 调整首项系数。

### 完整解答

先辨认缺失条件。$\lambda$ 与 $\lambda+1$ 都首一，但 $\lambda\nmid(\lambda+1)$，因为相除的余式为 $1$，所以这个对角阵尚不满足整除链。

第一步，$R_1\leftarrow R_1+R_2$：

$$B\cong\begin{pmatrix}\lambda&\lambda+1\\0&\lambda+1\end{pmatrix}.$$
第二步，$C_2\leftarrow C_2-C_1$：

$$B\cong\begin{pmatrix}\lambda&1\\0&\lambda+1\end{pmatrix}.$$
第三步，$C_1\leftrightarrow C_2$：

$$B\cong\begin{pmatrix}1&\lambda\\\lambda+1&0\end{pmatrix}.$$
第四步，$R_2\leftarrow R_2-(\lambda+1)R_1$：

$$B\cong\begin{pmatrix}1&\lambda\\0&-\lambda(\lambda+1)\end{pmatrix}.$$
第五步，$C_2\leftarrow C_2-\lambda C_1$：

$$B\cong\begin{pmatrix}1&0\\0&-\lambda(\lambda+1)\end{pmatrix}.$$
第六步，$R_2\leftarrow-R_2$，这一步乘的是非零常数 $-1$，得到

$$\boxed{B\cong\operatorname{diag}\bigl(1,\lambda(\lambda+1)\bigr)}.$$
所以不变因子为 $d_1=1$、$d_2=\lambda(\lambda+1)$。它们首一，且 $1\mid\lambda(\lambda+1)$。行列式检查：一次换列乘 $-1$，最后一次行倍乘又乘 $-1$，总因子为 $1$；最终行列式仍为 $\lambda(\lambda+1)$。本题表明，对角阵仍须检查“首一且依次整除”，不能见到非对角元全为零就停。

## 6. 多项式逆的充要条件：一般证明与例子（lesson08-q06）

建议用时：14分钟。

设 $P$ 为数域，$A(\lambda)\in P[\lambda]^{n\times n}$，$n\ge1$。证明：

$$A(\lambda)\text{ 在多项式矩阵意义下可逆}\iff\det A(\lambda)\text{ 是非零常数}.$$
然后求 $U(\lambda)=\begin{pmatrix}1&\lambda\\0&1\end{pmatrix}$ 的多项式逆并核对；再用 $V(\lambda)=\operatorname{diag}(\lambda,1)$ 说明“行列式不是零多项式”为什么不足以保证多项式逆。两个例子不能替代前面的一般证明。

### 最小提示

必要性：对 $AB=I$ 取行列式，并用非零多项式乘积的次数相加。充分性：调用伴随矩阵恒等式，并检查除以的量是不是非零常数。

### 解题思路

把双向命题分开证明。先由多项式逆推出两个行列式的乘积为 $1$；再由常数行列式构造 $A^{-1}=\operatorname{adj}(A)/\det A$，同时检查左右乘积。最后分别验证常数行列式和非恒定行列式两个具体矩阵。

### 完整解答

条件：$A$ 必须是方阵，元素属于同一数域 $P$ 上的多项式环；“可逆”要求逆矩阵的元素仍是多项式。

必要性。若 $A$ 可逆，则存在 $B(\lambda)\in P[\lambda]^{n\times n}$，使 $AB=BA=I$。取行列式得

$$\det A\,\det B=1.$$
因此两个行列式都不是零多项式。非零多项式乘积的次数等于次数之和，所以

$$\deg(\det A)+\deg(\det B)=\deg1=0.$$
两个次数都是非负整数，故都为 $0$，从而 $\det A$ 是非零常数。

充分性。若 $\det A=c\in P$ 且 $c\ne0$，则伴随矩阵 $\operatorname{adj}(A)$ 的每个元素都是某个代数余子式，因而仍属于 $P[\lambda]$。由于 $1/c\in P$，矩阵

$$B(\lambda)=\frac1c\operatorname{adj}(A(\lambda))$$
也是多项式矩阵。伴随矩阵恒等式给出

$$AB=BA=\frac1c\det(A)I=I.$$
因此 $A$ 在多项式矩阵意义下可逆。两方向均已证明。

具体检验一。$\det U=1$，取

$$U^{-1}=\begin{pmatrix}1&-\lambda\\0&1\end{pmatrix}.$$
两种乘积的右上角分别为 $-\lambda+\lambda=0$ 和 $\lambda-\lambda=0$，对角元均为 $1$，故 $UU^{-1}=U^{-1}U=I$。这也说明 $U$ 的元素含 $\lambda$ 不妨碍它有多项式逆。

具体检验二。$\det V=\lambda$ 不是零多项式，却不是非零常数。若 $VW=I$，考察 $(1,1)$ 元就要求 $\lambda w_{11}=1$，故 $w_{11}=1/\lambda\notin P[\lambda]$，矛盾。它的有理函数逆为 $\operatorname{diag}(1/\lambda,1)$，但不存在多项式逆。

## 7. 同秩、同行列式仍可能不相抵（lesson08-q07）

建议用时：12分钟。

设

$$A(\lambda)=\operatorname{diag}(\lambda,\lambda),\qquad B(\lambda)=\operatorname{diag}(1,\lambda^2).$$
先比较它们的秩和行列式，再判断它们是否相抵。请直接从三种合法初等变换出发，证明“所有元素都能被 $\lambda$ 整除”这一性质在相抵变换下保持，并用它作出结论。

### 最小提示

$0$ 也能被 $\lambda$ 整除。逐一检查换行列、乘非零常数、多项式倍加；同时注意每种合法操作都有合法逆操作。

### 解题思路

先算行列式，由非零二阶子式得秩。再把“每个元素均属于 $\lambda P[\lambda]$”作为检查属性，说明每一步都保持它；利用逆操作补齐双向保持，最后比较 $A$ 的所有元素和 $B$ 中的 $1$。

### 完整解答

共同的粗略信息：

$$\det A=\lambda^2=\det B.$$
这个二阶子式不是零多项式，所以二者的秩均为 $2$。但这些信息还不足以决定相抵关系。

证明整除性质在每一步下保持。假设矩阵所有元素都能写成 $\lambda$ 乘以某个多项式。分别检查：

互换两行或两列，只改变元素位置，不改变整除性。

某行或列乘非零常数 $c$ 时，元素 $\lambda a$ 变成 $\lambda(ca)$，仍能被 $\lambda$ 整除。

把一行或列的 $p(\lambda)$ 倍加到另一行或列时，受影响的每个元素形如 $\lambda a+p(\lambda)\lambda b=\lambda(a+pb)$，仍能被 $\lambda$ 整除。

因此经有限次合法初等变换，这一性质一直保持。反过来，换行列的逆仍为互换，乘 $c$ 的逆是乘 $c^{-1}$，加 $p$ 倍的逆是加 $-p$ 倍；它们也都是合法初等变换。因此相抵的两个矩阵中，一个的所有元素都能被 $\lambda$ 整除，当且仅当另一个也有此性质。

应用到本题。$A$ 的非零元素为 $\lambda$，零元素也等于 $\lambda\cdot0$，故 $A$ 的每个元素均能被 $\lambda$ 整除。$B$ 的 $(1,1)$ 元为 $1$，不能被 $\lambda$ 整除：若 $1=\lambda h(\lambda)$，非零时右侧次数至少为 $1$，矛盾。因此

$$\boxed{A(\lambda)\not\cong B(\lambda)}.$$
这个反例同时说明：“秩相同且行列式相同”只是部分信息，不能作为多项式矩阵相抵的充分条件。

## 8. 三阶上双对角阵的 Smith 化简（lesson08-q08）

建议用时：16分钟。

下面是教材例3.2.3的三阶改编训练。设 $t=\lambda-2$，只用合法初等变换，将

$$T(\lambda)=\begin{pmatrix}t&-1&0\\0&t&-1\\0&0&t\end{pmatrix}$$化为 Smith 标准形。每步注明行或列操作并展示中间矩阵，写出不变因子；用原行列式和 $\lambda=2$ 时的数字矩阵检查结果。

### 最小提示

先把第一行中的 $-1$ 换到左上角，再乘非零常数 $-1$ 得到主元 $1$。清掉第一行列后，对右下二阶块重复同样做法。

### 解题思路

第一轮取得主元 $1$，剩余块成为 $\begin{pmatrix}t^2&-1\\0&t\end{pmatrix}$；第二轮再取得主元 $1$，最后留下 $t^3$。整个过程只需要交换、乘 $-1$ 和多项式倍加，不需要除以 $t$。

### 完整解答

全过程把 $t=\lambda-2$ 视为多项式。所有中间式都在 $P[\lambda]$ 内。

第一轮：得到并清理第一个主元。先做 $C_1\leftrightarrow C_2$：

$$T\cong\begin{pmatrix}-1&t&0\\t&0&-1\\0&0&t\end{pmatrix}.$$
再做 $R_1\leftarrow-R_1$：

$$T\cong\begin{pmatrix}1&-t&0\\t&0&-1\\0&0&t\end{pmatrix}.$$
做 $R_2\leftarrow R_2-tR_1$。其中第二行第二元为 $0-t(-t)=t^2$：

$$T\cong\begin{pmatrix}1&-t&0\\0&t^2&-1\\0&0&t\end{pmatrix}.$$
做 $C_2\leftarrow C_2+tC_1$：

$$T\cong\begin{pmatrix}1&0&0\\0&t^2&-1\\0&0&t\end{pmatrix}.$$
第二轮：处理右下二阶块。做 $C_2\leftrightarrow C_3$：

$$T\cong\begin{pmatrix}1&0&0\\0&-1&t^2\\0&t&0\end{pmatrix}.$$
做 $R_2\leftarrow-R_2$：

$$T\cong\begin{pmatrix}1&0&0\\0&1&-t^2\\0&t&0\end{pmatrix}.$$
做 $R_3\leftarrow R_3-tR_2$。右下角为 $0-t(-t^2)=t^3$：

$$T\cong\begin{pmatrix}1&0&0\\0&1&-t^2\\0&0&t^3\end{pmatrix}.$$
最后做 $C_3\leftarrow C_3+t^2C_2$，得到

$$\boxed{T\cong\operatorname{diag}(1,1,t^3)}.$$
代回 $t=\lambda-2$，三个不变因子为

$$d_1=1,\qquad d_2=1,\qquad d_3=(\lambda-2)^3.$$
三个非零元都首一，且 $1\mid1\mid(\lambda-2)^3$，故这就是 Smith 标准形。

检查一：行列式。原矩阵上三角，$\det T=t^3$。全程两次换列、两次乘 $-1$，它们的行列式因子相乘为 $(-1)^4=1$，其余倍加操作不改变行列式。最终对角元乘积也是 $t^3$。

检查二：代入 $\lambda=2$。此时 $t=0$，原矩阵为

$$T(2)=\begin{pmatrix}0&-1&0\\0&0&-1\\0&0&0\end{pmatrix}.$$
它的第2、3列线性无关，秩为 $2$；终点为 $\operatorname{diag}(1,1,0)$，秩也为 $2$。两边在该点一致。注意这与多项式矩阵 $T(\lambda)$ 的秩为 $3$ 并不冲突：$t^3$ 不是零多项式，只是在 $\lambda=2$ 时取值为零。

## 正文历年题及衔接附问的完整底稿

2008原卷小问与自编衔接：用同一个矩阵看两种任务
    原卷题面：2007–2008学年第1学期A卷，2008-01-16，汇编PDF62页第一题第（1）问：设

    $$A=\begin{bmatrix}1&1&-2\\-2&-2&3\\-1&-1&1\end{bmatrix},$$

    求$A$的特征多项式和全部特征值。原第一大题20分，该小问按PDF55页评分标准为6分。以下完整解答该小问。

    
      查看原卷题面截图（本小问）
      
        
        原卷汇编PDF62页；20分是整个第一大题分值，第（1）问按PDF55页评分标准为6分。上方已完整转写本小问题面。
      
    
    
      最小提示、思路与完整解答：原卷第（1）问
      最小提示：先写$\lambda I-A$，注意非对角元取负号。

      思路：按第一行展开行列式，再合并同类项；不要把原矩阵的对角元当特征值。

      $$M(\lambda)=\lambda I-A=
        \begin{bmatrix}\lambda-1&-1&2\\2&\lambda+2&-3\\1&1&\lambda-1\end{bmatrix}.$$

      完整计算：第一行展开为

      $$\det M=(\lambda-1)[(\lambda+2)(\lambda-1)+3]$$
        $$\qquad+[2(\lambda-1)+3]+2[2-(\lambda+2)]$$
        $$=(\lambda-1)(\lambda^2+\lambda+1)+(2\lambda+1)-2\lambda=\lambda^3.$$

      所以$f_A(\lambda)=\lambda^3$，唯一不同的特征值为0，代数重数3，按重数列出为$0,0,0$。检查$\operatorname{tr}A=0$、$\det A=0$，与特征值的和与积吻合；这些检查本身不足以代替计算。

    
    自编衔接附问（不属于原卷第（1）问，也不占其6分）：不用行列式因子法，仅用本日初等变换求$M(\lambda)$的Smith标准形及不变因子。先独立尝试寻找常数主元。

    
      最小提示、思路与完整解答：相抵标准形附问
      最小提示：第三行第一列已经是1；先交换到左上角。后面的$-2\lambda-1$可用另一个$\lambda$消出常数$-1$。

      思路：找1 → 消首行首列 → 右下块制造第二个1 → 清零 → 检查整除链。不得直接把某一行除以$\lambda$。

      先交换$R_1,R_3$：

      $$\begin{bmatrix}1&1&\lambda-1\\2&\lambda+2&-3\\
        \lambda-1&-1&2\end{bmatrix}.$$

      做$R_2\leftarrow R_2-2R_1$、$R_3\leftarrow R_3-(\lambda-1)R_1$，再做$C_2\leftarrow C_2-C_1$、$C_3\leftarrow C_3-(\lambda-1)C_1$：

      $$\begin{bmatrix}1&0&0\\
        0&\lambda&-2\lambda-1\\0&-\lambda&-\lambda^2+2\lambda+1\end{bmatrix}.$$

      做$R_3\leftarrow R_3+R_2$，再做$C_3\leftarrow C_3+2C_2$：

      $$\begin{bmatrix}1&0&0\\0&\lambda&-1\\0&0&-\lambda^2\end{bmatrix}.$$

      交换$C_2,C_3$，令$R_2\leftarrow-R_2$：

      $$\begin{bmatrix}1&0&0\\0&1&-\lambda\\0&-\lambda^2&0\end{bmatrix}.$$

      最后做$R_3\leftarrow R_3+\lambda^2R_2$、$C_3\leftarrow C_3+\lambda C_2$、$R_3\leftarrow-R_3$，得到

      $$M(\lambda)\cong\operatorname{diag}(1,1,\lambda^3).$$

      所以不变因子为$1,1,\lambda^3$。三项首一且$1\mid1\mid\lambda^3$；两边行列式都是$\lambda^3$，秩均为3。原卷其余小问涉及三类因子、最小多项式与Jordan形，分别在后续3.3–3.6建立方法，本日的附问已经给出完整题面和解答。
