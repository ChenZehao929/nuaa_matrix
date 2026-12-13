# 第7日答案底稿：第1–2章闭环复习

本卷8题100分，建议100分钟；分值与时间为本次训练设置，不是学校考试承诺。
来源：教材第1章1.3–1.4、1.6，第2章2.1–2.7；第6题对应第2章习题27（印刷81页 / PDF88页）。第7题为2012-01-09原卷第五题（汇编PDF99页）20分；第8题为2008-01-16原卷第二题（汇编PDF63页）20分，本卷折算15分；其延伸不属于原卷。
题面、提示、思路、答案与HTML同源生成。自主自评分与工作台关键词覆盖反馈不同；后者不能代替逐步阅卷。

## 1. 概念辨析：条件少一个，结论还成立吗（lesson07-q01）

建议8分钟，本卷10分。

在实数域上判断并给出理由或反例：（1）集合含零向量就一定是子空间；（2）$n$ 维空间中任意 $n$ 个向量都是一组基；（3）$U\cap W=\{0\}$ 就能断言 $V=U\dotplus W$；（4）$n$ 阶矩阵的特征多项式有 $n$ 个根（按重数计），就可对角化；（5）保持非零向量夹角的线性变换一定正交。

### 最小提示

分别检查封闭性、线性无关、是否铺满 $V$、几何重数、是否保持长度。

### 解题思路

每条先写缺失条件，再找最小维数的反例；不能只写“错”。

### 完整解答

五条均不成立。（1）$\{(0,0),(1,0)\}$ 含零，但 $(1,0)+(1,0)=(2,0)$ 不在集合内。（2）在 $\mathbb R^2$ 取 $(1,0),(2,0)$，两向量相关。（3）在 $\mathbb R^3$ 取 $U=\operatorname{span}\{e_1\}$、$W=\operatorname{span}\{e_2\}$，交为零而和只是平面，未铺满 $V$；只能先说 $U+W$ 是直和。（4）$J=\begin{bmatrix}2&1\\0&2\end{bmatrix}$ 有二重根2，但 $E_2=\operatorname{span}\{e_1\}$，几何重数1，不可对角化。（5）$2I_2$ 保持夹角，却把每个非零向量的长度乘2，且 $(2I_2)^{\mathsf T}(2I_2)=4I_2\ne I_2$。正交要求保持内积，等价于保持长度；仅保持夹角不够。

建议每条2分：判断1分，说明缺失条件并给有效反例1分。

## 2. 坐标综合：为什么必须写成 εAx（lesson07-q02）

建议12分钟，本卷15分。

在 $\mathbb R^2$ 中，$\mathcal T(s,t)=(2s,3t)^{\mathsf T}$。取基 $\varepsilon=(\varepsilon_1,\varepsilon_2)$，其中 $\varepsilon_1=(1,0)^{\mathsf T}$、$\varepsilon_2=(1,1)^{\mathsf T}$。（1）按基像求 $A=[\mathcal T]_\varepsilon$；（2）若 $[v]_\varepsilon=x=(1,2)^{\mathsf T}$，求 $v$、$[\mathcal T(v)]_\varepsilon$ 和 $\mathcal T(v)$；（3）令 $E=(\varepsilon_1,\varepsilon_2)$ 为以标准坐标写出的基矩阵，$B$ 为标准基下矩阵，验证 $BE=EA$；（4）直接计算 $AEx$，说明它为何不能代替 $\mathcal T(v)$。

### 最小提示

$\mathcal T(\varepsilon_2)=(2,3)^{\mathsf T}=-\varepsilon_1+3\varepsilon_2$。先“做基像”，再“换成该基的坐标”。

### 解题思路

基像坐标作列 → $Ax$ 是输出坐标 → $E(Ax)$ 还原对象 → 用标准矩阵 $B$ 交叉核对。

### 完整解答

（1）$\mathcal T(\varepsilon_1)=2\varepsilon_1$，$\mathcal T(\varepsilon_2)=-\varepsilon_1+3\varepsilon_2$，故

$$A=\begin{bmatrix}2&-1\\0&3\end{bmatrix},\quad E=\begin{bmatrix}1&1\\0&1\end{bmatrix},\quad B=\operatorname{diag}(2,3).$$

（2）

$$v=Ex=\begin{bmatrix}3\\2\end{bmatrix},\quad [\mathcal T(v)]_\varepsilon=Ax=\begin{bmatrix}0\\6\end{bmatrix},\quad \mathcal T(v)=EAx=\begin{bmatrix}6\\6\end{bmatrix}.$$

直接按变换定义算 $\mathcal T(3,2)=(6,6)^{\mathsf T}$，一致。（3）$BE=EA=\begin{bmatrix}2&2\\0&3\end{bmatrix}$，故 $A=E^{-1}BE$。（4）

$$AEx=A\begin{bmatrix}3\\2\end{bmatrix}=\begin{bmatrix}4\\6\end{bmatrix}\ne\begin{bmatrix}6\\6\end{bmatrix}.$$

数值乘法能做，不代表坐标含义匹配。$A$ 接收的是 $\varepsilon$ 坐标；$Ex$ 已是标准坐标，若要对它作用，应乘 $B$。因此 $\mathcal T(v)=BE x=EAx$。一般空间里 $\varepsilon$ 是一排基对象，甚至不必是数值矩阵；始终从 $\mathcal T(\varepsilon_i)$ 及线性性理解 $\varepsilon Ax$。

评分建议：基像与矩阵5分，坐标/对象4分，$BE=EA$ 3分，错误乘法解释3分。

## 3. 子空间综合：交、和、直和与唯一分解（lesson07-q03）

建议10分钟，本卷10分。

设 $U=\operatorname{span}\{(1,0,1)^{\mathsf T},(0,1,1)^{\mathsf T}\}$，$W=\operatorname{span}\{(1,1,0)^{\mathsf T}\}$。（1）求 $U\cap W$、$U+W$ 及维数；（2）判断 $\mathbb R^3=U\dotplus W$ 是否成立；（3）将 $v=(1,2,0)^{\mathsf T}$ 唯一写成 $u+w$，$u\in U,w\in W$；（4）$U,W$ 是否构成正交直和？本次得到的 $u,w$ 是否垂直？说明这两个判断的区别。

### 最小提示

比较 $(a,b,a+b)^{\mathsf T}=c(1,1,0)^{\mathsf T}$。唯一分解还要核对三个分量。

### 解题思路

先解交集，再用维数公式判断是否铺满；解 $v=(a,b,a+b)+c(1,1,0)$。

### 完整解答

（1）比较分量得 $a=b=c$、$a+b=0$，所以 $c=0$，$U\cap W=\{0\}$。$U$ 的两生成元无关，维数2；$\dim W=1$。因此 $\dim(U+W)=2+1-0=3$，故 $U+W=\mathbb R^3$。（2）交为零且和铺满全空间，所以 $\mathbb R^3=U\dotplus W$。

（3）方程为 $a+c=1,b+c=2,a+b=0$，解出 $c=3/2,a=-1/2,b=1/2$，故

$$u=(-1/2,1/2,0)^{\mathsf T},\quad w=(3/2,3/2,0)^{\mathsf T},\quad u+w=v.$$

若另有 $v=u'+w'$，则 $u-u'=w'-w\in U\cap W=\{0\}$，故分解唯一。（4）这对具体 $u,w$ 恰好内积为0，但 $U,W$ 两个子空间并不正交：$(1,0,1)\cdot(1,1,0)=1$。因此不能把整个直和称为正交直和。某一次分解垂直，并不能证明对所有 $u\in U,w\in W$ 都垂直。

评分建议：交集3分、和/直和3分、分解2分、正交辨析2分。

## 4. 值域与核：矩形矩阵该怎样做（lesson07-q04）

建议8分钟，本卷10分。

设 $\mathcal L:\mathbb R^3\to\mathbb R^2$，$\mathcal L(s,t,u)=(s+t,t+u)^{\mathsf T}$。（1）写标准矩阵；（2）求值域和核的基及维数；（3）判定单射、满射；（4）能否对它直接使用“特征值—相似对角化”算法？

### 最小提示

值域看原矩阵列，核解 $Ax=0$。维数定理右边是定义域维数3。

### 解题思路

列向量张成像空间；以自由变量写出核；矩形映射的输入输出空间不同。

### 完整解答

$$C=\begin{bmatrix}1&1&0\\0&1&1\end{bmatrix}.$$

第一、三列是 $\mathbb R^2$ 的标准基，所以 $R(\mathcal L)=\mathbb R^2$，可取基 $\{(1,0)^{\mathsf T},(0,1)^{\mathsf T}\}$，秩为2。核方程 $s+t=0,t+u=0$ 给出

$$\ker\mathcal L=\operatorname{span}\{(1,-1,1)^{\mathsf T}\},\quad \dim\ker\mathcal L=1.$$

检查 $2+1=3$。核非零，故不单射；值域等于整个 $\mathbb R^2$，故满射。$\mathcal L$ 不是同一空间上的线性变换，不能直接将输出与原输入相比较来写 $\mathcal L(v)=\lambda v$，$C$ 也非方阵，通常的相似对角化不适用。

评分建议：矩阵2分、值域与核各3分、单满射及边界2分。

## 5. 重根参数题：根数够了，方向够不够（lesson07-q05）

建议10分钟，本卷10分。

设 $A_t=\begin{bmatrix}2&t&0\\0&2&0\\0&0&3\end{bmatrix}$，$t\in\mathbb R$。求全部特征值、每个特征子空间及代数/几何重数，判断可对角化的参数条件。参数允许对角化时写出 $P,D$ 并验 $A_tP=PD$；不能对角化时说明缺几个独立特征方向。

### 最小提示

特征多项式与 $t$ 无关；$(A_t-2I)x=0$ 中的 $t x_2=0$ 才决定答案。

### 解题思路

先求根，再按 $t=0$ 与 $t\ne0$ 分别解核，比较每个根的两种重数。

### 完整解答

$$f_{A_t}(\lambda)=(\lambda-2)^2(\lambda-3),\quad m_2=2,\quad m_3=1.$$

对2，方程为 $t x_2=0,x_3=0$。当 $t=0$，$E_2=\operatorname{span}\{e_1,e_2\}$，$g_2=2$；当 $t\ne0$，$E_2=\operatorname{span}\{e_1\}$，$g_2=1$。对3，方程强制 $x_1=x_2=0$，始终有 $E_3=\operatorname{span}\{e_3\}$，$g_3=1$。

故 $A_t$ 可对角化当且仅当 $t=0$。此时取 $P=I_3,D=\operatorname{diag}(2,2,3)$，直接得 $A_0P=PD$。$t\ne0$ 时独立特征向量总数为2，缺1个方向；再写多个 $e_1$ 的倍数不会增加独立方向数。全部特征向量分别是上述特征子空间去掉零向量。

评分建议：根/代数重数2分，两个核及参数讨论5分，判据及验证3分。

## 6. 证明：正交变换的不变子空间为何可正交分块（lesson07-q06）

建议12分钟，本卷10分。

设 $V$ 是有限维实内积空间，$\mathcal Q$ 为正交变换，$W$ 为其不变子空间。（1）证明 $W^\perp$ 也不变；（2）说明适配标准正交基下的矩阵为何是块对角阵；（3）以 $A=\begin{bmatrix}2&1\\0&3\end{bmatrix}$、$W=\operatorname{span}\{e_1\}$ 说明一般线性变换不能照搬结论。此题对应教材第2章习题27（印刷81页 / PDF88页），扩展了分块解释。

### 最小提示

先利用有限维和正交变换的单射性推出 $\mathcal Q(W)=W$，再对 $u\in W^\perp,w\in W$ 写 $w=\mathcal Q(z)$。

### 解题思路

保持内积 + $W$ 上满射 → 像仍与 $W$ 垂直 → 两个子空间均不变 → 两个非对角块都为零。

### 完整解答

（1）正交变换保持长度，故 $\mathcal Q(v)=0$ 推出 $\|v\|=0$，所以单射。限制到 $W$ 后仍单射，有限维给出 $\dim\mathcal Q(W)=\dim W$。结合 $\mathcal Q(W)\subseteq W$，得 $\mathcal Q(W)=W$。任取 $u\in W^\perp,w\in W$，存在 $z\in W$ 使 $w=\mathcal Q(z)$，于是

$$\langle\mathcal Q(u),w\rangle=\langle\mathcal Q(u),\mathcal Q(z)\rangle=\langle u,z\rangle=0.$$

故 $\mathcal Q(u)\in W^\perp$，即 $W^\perp$ 不变。（2）取 $W$ 和 $W^\perp$ 各自的标准正交基，合为 $V=W\oplus W^\perp$ 的标准正交基。两部分都不流向另一部分，故矩阵为 $\operatorname{diag}(Q_1,Q_2)$；整体正交进一步给出 $Q_i^{\mathsf T}Q_i=I$。（3）$Ae_1=2e_1$，所以 $W$ 不变；但 $W^\perp=\operatorname{span}\{e_2\}$，$Ae_2=e_1+3e_2\notin W^\perp$。此时只能保证左下块为0，右上1不能删掉。

数字正例：$Q=\operatorname{diag}(-1,1)$、$W=\operatorname{span}\{e_1\}$，$W^\perp=\operatorname{span}\{e_2\}$；两个方向分别反向和不动。评分建议：$\mathcal Q(W)=W$ 3分，内积论证4分，分块及反例3分。

## 7. 原卷综合：多项式对象、值域核与正交化（lesson07-q07）

建议20分钟，本卷20分。

2011–2012学年第1学期，2012-01-09，汇编PDF99页，第五题20分，四问完整展示。设 $\mathbb R[x]_3$ 表示次数小于3的实多项式及零多项式构成的空间。（1）确定维数并写一组基；（2）对 $f(x)=a_0+a_1x+a_2x^2$，给定

$$T(f)=(a_0-a_1)+(a_1-a_2)x+(a_2-a_0)x^2,$$

求 $T$ 在所取基下的矩阵；（3）求 $R(T)$、$\ker T$ 及维数；（4）在内积 $\langle f,g\rangle=\int_{-1}^1f(x)g(x)\,dx$ 下求一组标准正交基，写出正交化中间步骤。

### 最小提示

用基 $(1,x,x^2)$ 求三个基像。正交化时 $x$ 与偶函数内积为0，但 $1$ 和 $x^2$ 不正交。

### 解题思路

先处理代数基和坐标矩阵，再处理积分内积。两种任务共享同一空间，但“基”不等于“标准正交基”。

### 完整解答

（1）每个多项式唯一写成 $a_0\cdot1+a_1x+a_2x^2$，故基取 $(1,x,x^2)$，维数3。

（2）$T(1)=1-x^2,T(x)=-1+x,T(x^2)=-x+x^2$，按列排列：

$$M=\begin{bmatrix}1&-1&0\\0&1&-1\\-1&0&1\end{bmatrix}.$$

（3）三列之和为0，前两列独立，所以秩2。于是

$$R(T)=\operatorname{span}\{1-x^2,-1+x\},\quad \dim R(T)=2.$$

由 $Ma=0$ 得 $a_0=a_1=a_2$，故 $\ker T=\operatorname{span}\{1+x+x^2\}$，维数1。检查 $T(1+x+x^2)=0$、$2+1=3$。核里的对象是多项式，不能停在坐标列 $(1,1,1)^{\mathsf T}$。

（4）Gram–Schmidt从 $1,x,x^2$ 开始。$u_1=1$，$\|u_1\|^2=2$。因 $\langle x,1\rangle=0$，$u_2=x$，$\|u_2\|^2=2/3$。最后

$$u_3=x^2-\frac{\langle x^2,1\rangle}{\langle1,1\rangle}\,1-\frac{\langle x^2,x\rangle}{\langle x,x\rangle}\,x=x^2-\frac{2/3}{2}=x^2-\frac13.$$

计算范数：

$$\|u_3\|^2=\int_{-1}^1(x^2-\tfrac13)^2dx=\frac25-\frac49+\frac29=\frac8{45}.$$

故可取

$$q_1=\frac1{\sqrt2},\quad q_2=\sqrt{\frac32}\,x,\quad q_3=\sqrt{\frac{45}8}\,(x^2-\tfrac13).$$

核对 $\langle u_3,1\rangle=2/3-(1/3)2=0$、$\langle u_3,x\rangle=0$，归一化后 $\langle q_i,q_j\rangle=\delta_{ij}$。这就是原卷末问的完整推导；其系数 $\sqrt{45/8}=3\sqrt5/(2\sqrt2)$ 与原答案一致。原卷评分合计20分：第（1）5分、第（2）6分、第（3）4分、第（4）5分。

## 8. 原卷综合：矩阵本身作向量时如何运算（lesson07-q08）

建议20分钟，本卷15分。

2007–2008学年第1学期，2008-01-16，汇编PDF63页，第二题20分，四问完整展示；本复习卷权重15分。设 $V=\mathbb R^{2\times2}$，使用通常的加法和数乘。（1）求维数和一组基；（2）设 $W$ 为所有实对称矩阵组成的集合，证明 $W$ 是子空间，求其维数和基；（3）在 $W$ 上定义 $\langle X,Y\rangle=\operatorname{tr}(YX)$，求一组标准正交基；（4）定义 $T(X)=X+X^{\mathsf T}$，写出 $T$ 在第（1）问基下的矩阵，求核与值域。

完成原卷后的延伸（不属于原卷分值）：求 $T$ 的特征值、特征子空间及一组特征向量基；解释 $T/2$ 为什么是投影。

### 最小提示

依次用基 $(E_{11},E_{12},E_{21},E_{22})$。$T$ 的表示矩阵是 $4\times4$，因为输入对象虽是 $2\times2$ 矩阵，空间维数却为4。

### 解题思路

将对称矩阵写成三个参数；基像作列；对称部分和反对称部分给出值域、核及特征方向。

### 完整解答

（1）$V$ 的维数4，基取 $\mathcal E=(E_{11},E_{12},E_{21},E_{22})$，其中 $E_{ij}$ 仅第 $(i,j)$ 元为1。

（2）零矩阵对称；若 $X,Y$ 对称，则 $(aX+bY)^{\mathsf T}=aX+bY$，故 $W$ 是子空间。任意对称矩阵为 $aE_{11}+b(E_{12}+E_{21})+dE_{22}$，此三向量独立，故维数3。

（3）在实对称矩阵上 $\operatorname{tr}(YX)=\sum_{i,j}x_{ij}y_{ij}$，是对称双线性型，且 $\operatorname{tr}(X^2)=a^2+2b^2+d^2>0$（$X\ne0$）。三基向量彼此正交，平方范数分别1、2、1，所以标准正交基为

$$E_{11},\quad \frac{E_{12}+E_{21}}{\sqrt2},\quad E_{22}.$$

（4）$T(E_{11})=2E_{11},T(E_{12})=E_{12}+E_{21},T(E_{21})=E_{12}+E_{21},T(E_{22})=2E_{22}$，故

$$[T]_{\mathcal E}=\begin{bmatrix}2&0&0&0\\0&1&1&0\\0&1&1&0\\0&0&0&2\end{bmatrix}.$$

$T(X)=0$ 当且仅当 $X^{\mathsf T}=-X$，故 $\ker T=\operatorname{span}\{E_{12}-E_{21}\}$，维数1。$T(X)$ 必对称；反过来任意 $S\in W$ 满足 $T(S/2)=S$，故 $R(T)=W$，维数3，检查 $3+1=4$。

延伸解答：$W$ 中向量满足 $T(S)=2S$，反对称子空间满足 $T(K)=0$，因此特征值为2、0，特征子空间分别为 $W$ 和 $\ker T$。特征向量基取 $(E_{11},E_{12}+E_{21},E_{22},E_{12}-E_{21})$，变换在此基下为 $\operatorname{diag}(2,2,2,0)$。任意 $X$ 唯一分解为

$$X=\frac{X+X^{\mathsf T}}2+\frac{X-X^{\mathsf T}}2=S+K.$$

令 $\Pi=T/2$，则 $\Pi(X)=S$，对 $S$ 不动、对 $K$ 归零，所以 $\Pi^2=\Pi$。若在整个矩阵空间使用 Frobenius 内积 $\langle X,Y\rangle_F=\operatorname{tr}(Y^{\mathsf T}X)$，对称与反对称子空间正交，$\Pi$ 是到 $W$ 的正交投影。不要把原卷仅在 $W$ 上的 $\operatorname{tr}(YX)$ 无条件搬到全空间：对反对称 $K=\begin{bmatrix}0&1\\-1&0\end{bmatrix}$ 有 $\operatorname{tr}(K^2)=-2$，不满足正定性。

复习卷评分建议：前两问4分，内积/正交基4分，表示矩阵4分，核与值域3分；延伸另作自检。
