# 第6日答案底稿：相似对角化、不变子空间与正交变换

教材：第2章2.5–2.7，印刷第69–77页 / PDF第76–84页。课件：《矩阵论2》第40–47张。历年题：2017-01-05汇编PDF第2页第2题；2018-01-05汇编PDF第7页第2题。

全部题面、最小提示、解题思路与完整解答与HTML同源生成。定义和定理后紧跟数字例子与通俗解释，一般证明另列。

## 1. 概念：可对角化到底需要什么（lesson06-q01）

判断下列说法真假并说明理由：（1）$n$阶矩阵有$n$个特征值就一定可对角化；（2）有$n$个线性无关特征向量就一定可对角化；（3）可对角化矩阵的每个特征值都满足几何重数等于代数重数；（4）$2I_2$虽然只有一个不同特征值，但不可对角化。

### 最小提示

把“不同特征值的个数”“按重数的根”“独立特征向量总数”三件事分开。

### 解题思路

用定理2.5.1和2.5.5逐条判断，并用 $J$ 与 $2I_2$ 作对比。

### 完整解答

（1）假。即使按代数重数有$n$个根，也可能几何重数不足，例如 $J=\begin{bmatrix}2&1\\0&2\end{bmatrix}$只有一个独立特征向量。（2）真。定理2.5.1说明把$n$个独立特征向量列成可逆矩阵$P$即可得到 $P^{-1}AP=D$。（3）真，在特征多项式在当前数域中分解的前提下，这是定理2.5.5。（4）假。$2I_2$的特征子空间是整个$\mathbb R^2$，有$e_1,e_2$两个独立特征向量，本身已经是对角矩阵。

关键区别：$n$个根是代数计数，$n$个独立特征向量是几何方向计数；后者才是可对角化的直接条件。

## 2. 计算：构造相似变换得到对角阵（lesson06-q02）

对

$$A=\begin{bmatrix}2&1\\0&3\end{bmatrix}$$

求全部特征值和特征向量，取由特征向量组成的 $P$，计算 $P^{-1}AP$，并用 $AP=PD$ 回代检查。说明 $P$ 的列为什么不能随便换成两个相关向量。

### 最小提示

分别解 $(A-2I)x=0$ 和 $(A-3I)x=0$；特征向量按列排入 $P$。

### 解题思路

先求两根，再取 $v_1=(1,0)^T,v_2=(1,1)^T$，直接验证两列等式。

### 完整解答

$f_A(t)=(t-2)(t-3)$。对 $\lambda=2$，$(A-2I)x=0$给 $x_2=0$，取 $v_1=(1,0)^{\mathsf T}$；对 $\lambda=3$，$(A-3I)x=0$给 $x_1=x_2$，取 $v_2=(1,1)^{\mathsf T}$。

$$P=\begin{bmatrix}1&1\\0&1\end{bmatrix},\quad P^{-1}=\begin{bmatrix}1&-1\\0&1\end{bmatrix},\quad D=\begin{bmatrix}2&0\\0&3\end{bmatrix}.$$

逐列计算 $Av_1=2v_1$、$Av_2=3v_2$，所以

$$AP=\begin{bmatrix}2&3\\0&3\end{bmatrix}=PD,$$ $$P^{-1}AP=D.$$

$P$必须可逆，等价于两列线性无关；若换成 $v_2=2v_1$，列相关，$P^{-1}$不存在，也不能构成一组新基。换列只会同时交换$P$的列和$D$的对角元，不会破坏对角化。

## 3. 辨析：重根时比较几何重数（lesson06-q03）

比较 $J=\begin{bmatrix}2&1\\0&2\end{bmatrix}$、$H=2I_2$、$K=\operatorname{diag}(1,1,3)$。分别写出每个特征值的代数重数和几何重数，判断是否可对角化。有人说“特征多项式相同就一定相似”，请用前两个矩阵反驳。

### 最小提示

重根必须解 $A-\lambda I$ 的核；$K$ 的1特征子空间有两个坐标方向。

### 解题思路

先列特征多项式，再求每个特征子空间维数，最后比较$g=m$。

### 完整解答

对 $J$、$H$，特征多项式都是 $(t-2)^2$，所以 $m_2=2$。$J-2I=\begin{bmatrix}0&1\\0&0\end{bmatrix}$，核为 $\operatorname{span}\{e_1\}$，故 $g_2=1$，不可对角化；$H-2I=0$，核为 $\mathbb R^2$，故 $g_2=2$，可对角化。

对 $K$，$f_K(t)=(t-1)^2(t-3)$。$E_1=\operatorname{span}\{e_1,e_2\}$，$g_1=m_1=2$；$E_3=\operatorname{span}\{e_3\}$，$g_3=m_3=1$，所以 $K$可对角化。

$J,H$有相同特征多项式却不相似，因为相似会把对应特征子空间线性同构，保持几何重数；但它们的几何重数分别为1和2。

## 4. 计算：判断一个生成子空间是否不变（lesson06-q04）

设 $A=\begin{bmatrix}2&1\\0&3\end{bmatrix}$。判断下列子空间是否为 $A$ 的不变子空间，并说明理由：（1）$W_1=\operatorname{span}\{e_1\}$；（2）$W_2=\operatorname{span}\{(1,1)^{\mathsf T}\}$；（3）$W_3=\operatorname{span}\{(1,0)^{\mathsf T},(0,1)^{\mathsf T}\}$。再写出 $W_1$ 的一组适配基下的分块矩阵。

### 最小提示

只需计算每个生成向量的像，检查是否还能写成原生成向量的线性组合。

### 解题思路

用生成元判据；一维子空间不变等价于生成向量是特征向量；全空间自动不变。

### 完整解答

（1）$Ae_1=2e_1\in W_1$，所以 $W_1$不变。（2）$A(1,1)^{\mathsf T}=(3,3)^{\mathsf T}=3(1,1)^{\mathsf T}$，所以 $W_2$也不变。（3）$W_3=\mathbb R^2$，任何线性变换都把全空间送回全空间，所以不变。

对 $W_1$取适配基 $(e_1,e_2)$，第一基向量属于$W_1$且 $Ae_1=2e_1$，矩阵已经是

$$\begin{bmatrix}2&1\\0&3\end{bmatrix}=\begin{bmatrix}A_{11}&A_{12}\\0&A_{22}\end{bmatrix}.$$

左下零块说明 $Ae_1$没有$e_2$分量。这里 $W_2$也不变，是因为 $(1,1)^T$本身是另一个特征向量；两个一维不变子空间正是本矩阵可对角化的两条方向。

## 5. 证明：不变子空间与分块上三角等价（lesson06-q05）

设 $W$ 是 $n$ 维线性空间 $V$ 的 $m$ 维子空间，$\mathcal A:V\to V$ 为线性变换。证明：（1）若 $W$ 是 $\mathcal A$ 的不变子空间，取 $W$ 的一组基并扩充为 $V$ 的一组基，则 $[\mathcal A]$ 具有 $\begin{bmatrix}A_{11}&A_{12}\\0&A_{22}\end{bmatrix}$ 形式；（2）反过来若某组基下矩阵有此形式，则前 $m$ 个基向量张成不变子空间。

### 最小提示

逐列观察：前$m$个基向量的像决定矩阵前$m$列；不变性意味着这些列的后$n-m$个坐标为0。

### 解题思路

定义保证前$m$个基向量的像仍在$W$，于是左下块为零；反向从零块读出封闭性。

### 完整解答

设适配基为 $\mathcal B=(w_1,\ldots,w_m,u_{m+1},\ldots,u_n)$。

（1）若 $W$不变，则对每个 $j\le m$，$\mathcal A(w_j)\in W$，可写成 $\sum_{i=1}^m a_{ij}w_i$，不含后面的 $u$方向。因此表示矩阵前$m$列的后$n-m$个分量全为0，矩阵形如

$$[\mathcal A]_{\mathcal B}=\begin{bmatrix}A_{11}&A_{12}\\0&A_{22}\end{bmatrix}.$$

（2）反之，若矩阵有此形式，则前$m$列的后$n-m$项为0，所以每个 $\mathcal A(w_j)$ 都属于 $\operatorname{span}\{w_1,\ldots,w_m\}=W$。任意 $w=\sum_{j=1}^m c_jw_j$ 的像是这些像的线性组合，仍在$W$，故$W$不变。

数字检查：$\begin{bmatrix}2&1\\0&3\end{bmatrix}$的$W=\operatorname{span}\{e_1\}$正是$m=1$时的例子；左下0而上右1允许后面的向量流入$W$，不允许$W$流出。

## 6. 计算：正交矩阵与Givens消元（lesson06-q06）

设 $x=(3,4)^{\mathsf T}$，取

$$Q=\begin{bmatrix}3/5&4/5\\-4/5&3/5\end{bmatrix}.$$

验证 $Q$ 为正交矩阵，求 $Qx$，并说明它如何保持长度、把第二个分量变为0。再给出 $Q^{-1}$。

### 最小提示

先算两列的内积和长度；再直接做矩阵乘法。

### 解题思路

列标准正交等价于 $Q^TQ=I$；结果向量长度应仍为5。

### 完整解答

$Q$的两列分别为 $(3/5,-4/5)^T$、$(4/5,3/5)^T$，内积为 $-12/25+12/25=0$，两列长度平方均为 $9/25+16/25=1$，故 $Q^TQ=I_2$，$Q$正交。

$$Qx=\begin{bmatrix}(3/5)3+(4/5)4\\(-4/5)3+(3/5)4\end{bmatrix}=\begin{bmatrix}5\\0\end{bmatrix}.$$

原向量长度为 $\sqrt{3^2+4^2}=5$，结果长度也是5，体现正交矩阵保持长度；第二分量为0，体现Givens消元。逆矩阵为转置：

$$Q^{-1}=Q^T=\begin{bmatrix}3/5&-4/5\\4/5&3/5\end{bmatrix}.$$

## 7. 历年题：参数何时可对角化（lesson06-q07）

（2016–2017 学年第 1 学期，考试日期 2017-01-05，汇编 PDF 第 2 页，第 2 题）设线性变换 $\sigma:\mathbb R^3\to\mathbb R^3$ 为

$$\sigma(x_1,x_2,x_3)^{\mathsf T}=(x_3,-2x_1+x_2+a x_3,x_1)^{\mathsf T},$$

并令 $\varepsilon=(\varepsilon_1,\varepsilon_2,\varepsilon_3)$，其中 $\varepsilon_1=(1,0,0)^{\mathsf T}$、$\varepsilon_2=(1,1,0)^{\mathsf T}$、$\varepsilon_3=(1,1,1)^{\mathsf T}$。求：（1）$\sigma(\varepsilon_i)$；（2）$A_\varepsilon=[\sigma]_\varepsilon$；（3）$\sigma$ 的特征值；（4）$\sigma$ 何时可对角化，并说明理由。

### 最小提示

先在标准基下写 $B$，再把基像换成 $\varepsilon$ 坐标；特征值可用相似不变性。重根 $1$ 要比较 $E_1$ 的维数。

### 解题思路

基像 → $A_\varepsilon$ → 标准坐标矩阵 $B$ → $(t-1)^2(t+1)$ → 解 $E_1$ 和 $E_{-1}$。

### 完整解答

标准基下矩阵为

$$B=\begin{bmatrix}0&0&1\\-2&1&a\\1&0&0\end{bmatrix}.$$

先算基像：

$$\sigma(\varepsilon_1)=(0,-2,1)^{\mathsf T},\quad \sigma(\varepsilon_2)=(0,-1,1)^{\mathsf T},\quad \sigma(\varepsilon_3)=(1,a-1,1)^{\mathsf T}.$$

由于 $\varepsilon x=(x_1+x_2+x_3,x_2+x_3,x_3)^{\mathsf T}$，三列分别换成 $\varepsilon$ 坐标：

$$[\sigma(\varepsilon_1)]_\varepsilon=(2,-3,1)^{\mathsf T},\quad [\sigma(\varepsilon_2)]_\varepsilon=(1,-2,1)^{\mathsf T},\quad [\sigma(\varepsilon_3)]_\varepsilon=(2-a,a-2,1)^{\mathsf T},$$ $$A_\varepsilon=\begin{bmatrix}2&1&2-a\\-3&-2&a-2\\1&1&1\end{bmatrix}.$$

$A_\varepsilon$ 与 $B$ 相似，所以特征值由 $B$ 的特征多项式给出：

$$f_B(t)=\det(tI-B)=(t-1)^2(t+1).$$

对 $\lambda=1$，解 $(B-I)x=0$ 得

$$x_3=x_1,\qquad (a-2)x_1=0,\qquad x_2\text{自由}.$$

因此当 $a\ne2$ 时 $g_1=1$，当 $a=2$ 时 $g_1=2$。对 $\lambda=-1$，解得 $E_{-1}=\operatorname{span}\{(2,a+2,-2)^{\mathsf T}\}$，所以 $g_{-1}=1$。代数重数为 $m_1=2,m_{-1}=1$，故总能得到的独立特征向量数在 $a\ne2$ 时为 $1+1=2$，在 $a=2$ 时为 $2+1=3$。结论：

$$\boxed{\sigma\text{ 可对角化}\iff a=2.}$$

这道题的失分点是只写出三个根就宣布可对角化；根的重数已经告诉我们 $\lambda=1$ 是重根，必须继续算几何重数。

## 8. 历年题：反射变换为何是正交变换（lesson06-q08）

（2017–2018 学年第 1 学期，考试日期 2018-01-05，汇编 PDF 第 7 页，第 2 题）设 $\alpha=(-1,1,1)^{\mathsf T}$，定义 $\sigma:\mathbb R^3\to\mathbb R^3$ 为

$$\sigma(x)=x-\frac23(\alpha^{\mathsf T}x)\alpha.$$

令 $\alpha_1=(-1,1,1)^{\mathsf T}$、$\alpha_2=(0,2,1)^{\mathsf T}$、$\alpha_3=(0,0,3)^{\mathsf T}$。证明 $\sigma$ 是线性变换；求 $A_\alpha=[\sigma]_\alpha$；求标准基下矩阵 $Q$ 并证明它是正交矩阵。

### 最小提示

线性性直接利用内积对 $x$ 的线性；先算三个基向量的像，再把系数放入列；标准矩阵用 $Q=I-\frac23\alpha\alpha^{\mathsf T}$。

### 解题思路

关键恒等式是 $(\alpha\alpha^{\mathsf T})^2=(\alpha^{\mathsf T}\alpha)\alpha\alpha^{\mathsf T}=3\alpha\alpha^{\mathsf T}$，从而 $Q^2=I$。

### 完整解答

对任意 $x,y$ 和标量 $c$，有

$$\sigma(x+y)=x+y-\frac23\bigl(\alpha^{\mathsf T}x+\alpha^{\mathsf T}y\bigr)\alpha=\sigma(x)+\sigma(y),$$ $$\sigma(cx)=cx-\frac23c(\alpha^{\mathsf T}x)\alpha=c\sigma(x),$$

故 $\sigma$ 线性。因为 $\alpha^{\mathsf T}\alpha_1=3$、$\alpha^{\mathsf T}\alpha_2=3$、$\alpha^{\mathsf T}\alpha_3=3$，

$$\sigma(\alpha_1)=-\alpha_1,\quad \sigma(\alpha_2)=\alpha_2-2\alpha_1,\quad \sigma(\alpha_3)=\alpha_3-2\alpha_1.$$

所以

$$A_\alpha=\begin{bmatrix}-1&-2&-2\\0&1&0\\0&0&1\end{bmatrix}.$$

标准基下

$$Q=I-\frac23\alpha\alpha^{\mathsf T}=\frac13\begin{bmatrix}1&2&2\\2&1&-2\\2&-2&1\end{bmatrix}.$$

记 $R=\frac23\alpha\alpha^{\mathsf T}$。因 $\alpha^{\mathsf T}\alpha=3$，有 $R^2=\frac49(\alpha\alpha^{\mathsf T})^2=\frac49\cdot3\alpha\alpha^{\mathsf T}=2R$，于是

$$Q^2=(I-R)^2=I-2R+R^2=I.$$

$Q$ 对称，故 $Q^{\mathsf T}Q=Q^2=I$，$Q$ 是正交矩阵。几何上，$\alpha$ 方向的特征值为 $-1$，与 $\alpha$ 正交的平面上特征值为 $1$，这是关于该平面的反射。也可直接验证内积保持：将 $Qx,Qy$ 展开，交叉项恰好抵消，得到 $(Qx)^{\mathsf T}(Qy)=x^{\mathsf T}y$。
