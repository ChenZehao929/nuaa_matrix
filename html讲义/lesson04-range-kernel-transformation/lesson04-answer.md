# 第4日答案底稿：值域、核与线性变换

教材：2.2–2.3，印刷第55–60页 / PDF第62–67页；核心定义及证明见印刷第56–60页 / PDF第63–67页。课件：《矩阵论2》第18–27张。真题：2007–2008学年（2008-01-16）汇编PDF63页第二题第（4）问；2011–2012学年（2012-01-09）PDF99页第五题前三问。

采用标准描述、数字演示与通俗解释配合一般性证明。下列题面、提示、思路与完整答案与HTML同源生成。

## 1. 概念：值域和核分别收集什么？（lesson04-q01）

对 $\mathcal T(x,y,z)=(x+2y+3z,2x+4y+6z)^{\mathsf T}$，写出值域和核的定义、各自所在空间，并判断 $(5,10)^{\mathsf T}$ 是否在值域、$(-2,1,0)^{\mathsf T}$ 是否在核。最后写出秩与零度。

### 最小提示

输出总是 $(t,2t)^{\mathsf T}$；求核解 $x+2y+3z=0$。

### 解题思路

先按标准定义区分输入和输出，再解集合，给基，最后数基向量的个数。

### 完整解答

值域是 $\{\mathcal T(v)\mid v\in\mathbb R^3\}\subseteq\mathbb R^2$，核是 $\{v\in\mathbb R^3\mid\mathcal T(v)=0\}\subseteq\mathbb R^3$。

$$R(\mathcal T)=\operatorname{span}\{(1,2)^{\mathsf T}\},\qquad
\ker(\mathcal T)=\operatorname{span}\{(-2,1,0)^{\mathsf T},(-3,0,1)^{\mathsf T}\}.$$

$(5,10)^{\mathsf T}=\mathcal T(5,0,0)$ 在值域；$\mathcal T(-2,1,0)=0$，故给定输入在核中。秩为 1、零度为 2，$1+2=3$ 检查输入维数。通俗地说，能到的输出只在一条直线上，而输入有两个独立方向会被压零。

## 2. 计算：求值域基、核基及维数（lesson04-q02）

设 $\mathcal B:\mathbb R^3\to\mathbb R^2$ 在标准基下的矩阵为 $B=\begin{bmatrix}1&0&1\\0&1&1\end{bmatrix}$。求值域和核的基及维数，并判定是否单射、满射。

### 最小提示

前两列是主元列；解 $x+z=0,y+z=0$。

### 解题思路

取原主元列给值域基；设自由变量 $z=t$ 给核的参数式；用输入维数3、目标维数2分别判断。

### 完整解答

前两列 $(1,0)^{\mathsf T}$、$(0,1)^{\mathsf T}$ 无关并生成整个 $\mathbb R^2$，故值域为 $\mathbb R^2$，维数为 2。解齐次方程得 $(x,y,z)=t(-1,-1,1)$，所以 $\ker(\mathcal B)=\operatorname{span}\{(-1,-1,1)^{\mathsf T}\}$，零度为 1。

检查：$B(-1,-1,1)^{\mathsf T}=0$，$2+1=3$。值域等于目标，故满射；核非零，故不单射。此例清楚说明目标只有2维，却可由3维输入映满，同时仍有输入方向被压零。

## 3. 证明：秩—零度定理的关键一步（lesson04-q03）

设 $\dim V_1=n$，$\mathcal A:V_1\to V_2$ 线性。取核的一组基 $u_1,\ldots,u_r$，扩充为输入基 $u_1,\ldots,u_n$。证明 $\mathcal A(u_{r+1}),\ldots,\mathcal A(u_n)$ 是值域的一组基，并推出维数关系。

### 最小提示

先证生成性；证明无关性时，把像的零线性组合送回核，再比较输入基下的两种表示。

### 解题思路

前 r 个像为零，剩余像生成值域。若剩余像有关系，其输入组合落在核中，便能用前 r 个核基表示；整组输入基的无关性迫使全部系数为零。

### 完整解答

任意输入 $v=\sum_{i=1}^n x_i u_i$，由前 $r$ 个像为零，得 $\mathcal A(v)=\sum_{i=r+1}^n x_i\mathcal A(u_i)$，故剩余像生成值域。

设 $\sum_{j=r+1}^n c_j\mathcal A(u_j)=0$，则 $w=\sum_{j=r+1}^n c_j u_j\in\ker(\mathcal A)$，因而 $w=\sum_{i=1}^r d_i u_i$。相减得整组基的零线性组合，故所有 $c_j,d_i=0$。剩余 $n-r$ 个像无关，因此 $\dim R(\mathcal A)=n-r$，与核维数 $r$ 相加为 $n$。

数值核对：主例题 $n=3,r=2$，核基 $k_1,k_2$ 扩充上 $e_1$；唯一剩余的像 $(1,2)^{\mathsf T}$ 是值域基，$2+1=3$。数字帮助理解，前面的任意系数论证才是一般性证明。

## 4. 辨析：坐标列是不是核向量本身？（lesson04-q04）

$\mathcal F(s,t)=(s+t,0)^{\mathsf T}$，两端采用同一基 $\varepsilon_1=(1,0)^{\mathsf T}$、$\varepsilon_2=(-1,1)^{\mathsf T}$。已知矩阵为 $C=\operatorname{diag}(1,0)$。有人解 $Cc=0$ 后声称“核为 $\operatorname{span}\{(0,1)^{\mathsf T}\}$”。指出错误，求实际的核与值域。

### 最小提示

解出的 $(0,1)^{\mathsf T}$ 是哪组基下的坐标？按这组基还原。

### 解题思路

用 $v=c_1\varepsilon_1+c_2\varepsilon_2$ 恢复输入；输出坐标也按同一基恢复。

### 完整解答

错误在于把非标准基的坐标列当作通常分量。$Cc=0$ 给 $c=t(0,1)^{\mathsf T}$，因此实际核向量是 $v=t\varepsilon_2=t(-1,1)^{\mathsf T}$。故核为 $\operatorname{span}\{(-1,1)^{\mathsf T}\}$。值域坐标由第一列生成，还原成 $\operatorname{span}\{\varepsilon_1\}=\operatorname{span}\{(1,0)^{\mathsf T}\}$。核和值域维数均为1，和为2。代入 $\mathcal F(-1,1)=0$、$\mathcal F(1,0)=(1,0)^{\mathsf T}$ 检查；反而 $\mathcal F(0,1)=(1,0)^{\mathsf T}\ne0$，直接否定了错误答案。

## 5. 计算：复合不交换，幂不能随意拆（lesson04-q05）

令 $S=\begin{bmatrix}1&1\\0&1\end{bmatrix}$、$H=\begin{bmatrix}1&0\\0&2\end{bmatrix}$。求 $SH,HS,S^2$ 与 $S^2-2S+I_2$；再判断 $(SH)^2=S^2H^2$ 是否成立，解释复合的执行顺序。

### 最小提示

先按矩阵乘法计算，注意 $SH$ 的右边 H 先作用。

### 解题思路

分别计算两种顺序和两种幂积；多项式的常数项是单位矩阵。

### 完整解答

$$SH=\begin{bmatrix}1&2\\0&2\end{bmatrix},\quad HS=\begin{bmatrix}1&1\\0&2\end{bmatrix},\quad S^2=\begin{bmatrix}1&2\\0&1\end{bmatrix}.$$

因此 $SH\ne HS$，且 $S^2-2S+I_2=0_{2\times2}$。

$$(SH)^2=\begin{bmatrix}1&6\\0&4\end{bmatrix},\qquad S^2H^2=\begin{bmatrix}1&8\\0&4\end{bmatrix}.$$

两者不相等。$SHx=S(Hx)$ 表示先 H 后 S。检查输入 $x=(0,1)^{\mathsf T}$ 时两种顺序给 $(2,2)^{\mathsf T}$ 和 $(1,2)^{\mathsf T}$；不能把不同变换当作可交换的数。

## 6. 计算：同步换基、相似与可逆（lesson04-q06）

线性变换 $\mathcal U(s,t)=(2s+t,t)^{\mathsf T}$，旧基是标准基，新基为 $(e_1,e_1+e_2)$。求新基下矩阵，写出逆变换，并判断 $I_2$ 与 $2I_2$ 是否相似。

### 最小提示

用新基的旧坐标组成 P；两端同步换基用 $P^{-1}AP$。逆变换从输出方程解回输入。

### 解题思路

先写 A、P 并相乘，用基像检查新矩阵；解 $u=2s+t,v=t$ 求逆；用 $P^{-1}I_2P=I_2$ 判定最后一问。

### 完整解答

$$A=\begin{bmatrix}2&1\\0&1\end{bmatrix},\quad P=\begin{bmatrix}1&1\\0&1\end{bmatrix},\quad P^{-1}=\begin{bmatrix}1&-1\\0&1\end{bmatrix},\quad B=P^{-1}AP=\begin{bmatrix}2&2\\0&1\end{bmatrix}.$$

检查新基像：$\mathcal U(e_1)=2e_1$，$\mathcal U(e_1+e_2)=2e_1+(e_1+e_2)$，给出 B 两列。

由输出 $(u,v)$ 解得 $t=v,s=(u-v)/2$，所以 $\mathcal U^{-1}(u,v)=((u-v)/2,v)^{\mathsf T}$，矩阵为 $\begin{bmatrix}1/2&-1/2\\0&1\end{bmatrix}$，与 A 左右相乘均为 $I_2$。

$I_2$ 与 $2I_2$ 不相似：任意可逆 P 都满足 $P^{-1}I_2P=I_2$，不能成为 $2I_2$。同秩并不足以保证相似。

## 7. 历年题：矩阵空间上的变换、核与值域（lesson04-q07）

**来源：**2007–2008 学年第 1 学期，2008-01-16，试卷汇编 PDF 63 页第二大题第（4）问，并补明第（1）问所用基；整道第二题20分。令 $V=\mathbb R^{2\times2}$，$\mathcal L(X)=X+X^{\mathsf T}$。在有序基 $(E_{11},E_{12},E_{21},E_{22})$ 下求表示矩阵，并求核、值域的基与维数。

$E_{ij}$ 表示第 $(i,j)$ 个位置为1、其余为0的 $2\times2$ 矩阵。原题中的内积、正交化部分不在本问内。

### 最小提示

四个基像分别是 $2E_{11},E_{12}+E_{21},E_{12}+E_{21},2E_{22}$。

### 解题思路

用四维系数列排矩阵，再令一般矩阵的像为零求核；值域先识别为对称矩阵，再证明每个对称矩阵确实可达。

### 完整解答

先取基像：$\mathcal L(E_{11})=2E_{11}$、$\mathcal L(E_{12})=E_{12}+E_{21}$、$\mathcal L(E_{21})=E_{12}+E_{21}$、$\mathcal L(E_{22})=2E_{22}$。因此

$$[\mathcal L]=\begin{bmatrix}2&0&0&0\\0&1&1&0\\0&1&1&0\\0&0&0&2\end{bmatrix}.$$

令 $X=\begin{bmatrix}a&b\\c&d\end{bmatrix}$，则

$$\mathcal L(X)=\begin{bmatrix}2a&b+c\\b+c&2d\end{bmatrix}.$$

像为零等价于 $a=d=0,c=-b$，故 $\ker(\mathcal L)=\operatorname{span}\{E_{12}-E_{21}\}$，零度为1。每个像均对称；反过来，对任意实对称矩阵 Y，取 $X=Y/2$，则 $\mathcal L(X)=Y$，所以值域就是全部实对称矩阵：

$$R(\mathcal L)=\operatorname{span}\{E_{11},E_{12}+E_{21},E_{22}\},\qquad\dim R(\mathcal L)=3.$$

检查三组基的独立性可比较三个独立元素位置，且 $3+1=4=\dim V$。通俗地说，这个变换输出对称部分的两倍，反对称方向被压零。矩阵对象是 $2\times2$，空间却是4维，表示矩阵应为 $4\times4$。

## 8. 历年题：多项式上的同一套算法（lesson04-q08）

**来源与分值：**2011–2012 学年第 1 学期（2011级），2012-01-09，汇编 PDF 99 页第五题的前三问，原题20分中本日部分为15分。$V=\mathbb R[x]_3$，即次数小于3的实多项式连同零多项式。对 $f(x)=a_0+a_1x+a_2x^2$，定义

$$\mathcal P(f)=(a_0-a_1)+(a_1-a_2)x+(a_2-a_0)x^2.$$

（1）求 V 的维数和一组基（5分）；（2）求在该基下的表示矩阵（6分）；（3）求值域与核的基及维数（4分）。原题第（4）问为内积正交化，此处不作本日必做题。

### 最小提示

用基 $(1,x,x^2)$；核要求三个系数差全为零。值域先看三个基像的线性关系。

### 解题思路

求三个基像并按列排矩阵。第三个基像是前两个之和的相反数，故选前两个作值域基；解系数关系 $a_0=a_1=a_2$ 得核。

### 完整解答

（1）$\dim V=3$，取有序基 $\alpha=(1,x,x^2)$。

（2）逐个代入：

$$\mathcal P(1)=1-x^2,\quad\mathcal P(x)=-1+x,\quad\mathcal P(x^2)=-x+x^2.$$

$$A_{\mathcal P}=\begin{bmatrix}1&-1&0\\0&1&-1\\-1&0&1\end{bmatrix}.$$

（3）三个基像相加为零，前两个无关：若 $c(1-x^2)+d(-1+x)=0$，比较 x 和 $x^2$ 系数得 $d=c=0$。故

$$R(\mathcal P)=\operatorname{span}\{1-x^2,-1+x\},\qquad\dim R(\mathcal P)=2.$$

核的条件是 $a_0-a_1=a_1-a_2=a_2-a_0=0$，解得 $a_0=a_1=a_2=t$，所以

$$\ker(\mathcal P)=\operatorname{span}\{1+x+x^2\},\qquad\dim\ker(\mathcal P)=1.$$

检查：$\mathcal P(1+x+x^2)=0$，秩与零度 $2+1=3$。也可把值域说成“系数和为0的多项式”：输出三个系数相加必为0，而这个平面维数2，与上面值域相同。原卷评分答案与上述结果一致。
