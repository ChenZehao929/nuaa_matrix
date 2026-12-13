# 第 20 单元 · 第 1 章期末复习 · 课后问答底稿

对应讲义：`lesson20.html`。每道题按“最小提示 → 解题思路 → 完整解答”三层组织。先独立作答，再逐层对照。

## 第 1 题　概念：判断两个集合是否为子空间

**最小提示**

先查零向量；再取任意两个元素查和、查数乘。不要只看几何外形。

**解题思路**

把条件 $x+y+z=c$ 中的 $c$ 代入零向量与向量的和，观察结果是否仍在集合中。

**完整解答**

- $W_1=\{(x,y,z)^{\mathsf T}\mid x+y+z=0\}$：$0+0+0=0$，零向量在内；若 $x+y+z=0$、$x'+y'+z'=0$，则 $(x+x')+(y+y')+(z+z')=0$，加法封闭；$k(x+y+z)=0$，数乘封闭。由教材定理 1.4.1，$W_1$ 是子空间。
- $W_2=\{(x,y,z)^{\mathsf T}\mid x+y+z=1\}$：零向量不满足 $0=1$；且 $(1,0,0)^{\mathsf T}+(0,1,0)^{\mathsf T}=(1,1,0)^{\mathsf T}$ 分量和为 2。既不含零向量也不加法封闭，故不是子空间。
- 补充：$W_1$ 的一组基为 $(1,-1,0)^{\mathsf T},(1,0,-1)^{\mathsf T}$，$\dim W_1=2$。

**错因归类**：若只写“$W_2$ 不是线性空间”，未点出零向量或封闭性失败，属表达错误。

## 第 2 题　证明：齐次方程组解空间是子空间

**最小提示**

用矩阵乘法的线性性：$A(x+y)=Ax+Ay$，$A(kx)=kAx$。维数来自基础解系。

**解题思路**

按非空 → 加法封闭 → 数乘封闭三步写，最后引用定理 1.4.1；维数用秩—零度关系。

**完整解答**

$A\cdot 0=0$，故 $0\in N(A)$，非空。任取 $x,y\in N(A)$，有 $A(x+y)=Ax+Ay=0+0=0$，故 $x+y\in N(A)$。任取 $k\in\mathbb R$，$A(kx)=kAx=0$，故 $kx\in N(A)$。因此 $N(A)$ 是 $\mathbb R^n$ 的子空间。

设 $\operatorname{rank}A=r$，齐次方程组的基础解系含 $n-r$ 个向量，它就是 $N(A)$ 的一组基，所以 $\dim N(A)=n-\operatorname{rank}A$。这是教材印刷第 18 页（PDF 第 25 页）例 1.4.2 的结论。

**错因归类**：漏写非空步骤，属条件错误；把 $\dim N(A)$ 写成 $\operatorname{rank}A$，属概念错误。

## 第 3 题　证明与计算：对称矩阵集合是子空间

**最小提示**

利用 $(A+B)^{\mathsf T}=A^{\mathsf T}+B^{\mathsf T}$ 与 $(kA)^{\mathsf T}=kA^{\mathsf T}$；维数由一般对称矩阵的独立参数个数确定。

**解题思路**

$W=\{A\in R^{2\times2}\mid A^{\mathsf T}=A\}$。先证三条判别条件，再把一般对称矩阵写成三个固定矩阵的线性组合。

**完整解答**

- 非空：零矩阵满足 $0^{\mathsf T}=0$。
- 加法封闭：若 $A^{\mathsf T}=A,\ B^{\mathsf T}=B$，则 $(A+B)^{\mathsf T}=A^{\mathsf T}+B^{\mathsf T}=A+B$，故 $A+B\in W$。
- 数乘封闭：$(kA)^{\mathsf T}=kA^{\mathsf T}=kA$，故 $kA\in W$。
- 基与维数：任取 $A=\begin{bmatrix}a&b\\b&d\end{bmatrix}=aE_{11}+b(E_{12}+E_{21})+dE_{22}$，三个矩阵线性无关且张成 $W$，故 $\dim W=3$，一组基为 $\begin{bmatrix}1&0\\0&0\end{bmatrix},\begin{bmatrix}0&1\\1&0\end{bmatrix},\begin{bmatrix}0&0\\0&1\end{bmatrix}$。

**来源**：2008 年 A 卷第 2 题 (2)（汇编 PDF 第 63 页，答案第 55 页），5 分。

## 第 4 题　证明：矩阵内积的四条条件

**最小提示**

先把 $(A,B)=\operatorname{tr}(B^{\mathsf T}A)$ 展开为分量形式 $ap+2bq+ds$。

**解题思路**

对 $A=\begin{bmatrix}a&b\\b&d\end{bmatrix},B=\begin{bmatrix}p&q\\q&s\end{bmatrix}$ 逐条验证对称性、加法性、齐次性、正定性。

**完整解答**

展开得 $(A,B)=ap+2bq+ds$。

- 对称性：$(B,A)=pa+2qb+sd=(A,B)$。
- 加法性：把 $A+C$ 的分量代入，$(A+C,B)=(a+a')p+2(b+b')q+(d+d')s=(A,B)+(C,B)$。
- 齐次性：$(kA,B)=kap+2kbq+kds=k(A,B)$。
- 正定性：$(A,A)=a^2+2b^2+d^2\geq0$；等号成立当且仅当 $a=b=d=0$，即 $A=0$。

四条成立，故为内积。关键点：因对称矩阵非对角元相等，展开式中 $bq$ 出现两次，系数为 2。

**错因归类**：漏写“$(A,A)=0\Rightarrow A=0$”的反向，属条件错误。

## 第 5 题　计算：Gram–Schmidt 正交化

**最小提示**

每一步 $\beta_k=\alpha_k-\sum_{j<k}(\alpha_k,\varepsilon_j)\varepsilon_j$，再除以范数。

**解题思路**

依次算投影系数、残差、范数、单位向量；最后做正交性检验。

**完整解答**

取 $\alpha_1=(1,1,0)^{\mathsf T},\ \alpha_2=(1,0,1)^{\mathsf T},\ \alpha_3=(0,1,1)^{\mathsf T}$。

- $\beta_1=(1,1,0)^{\mathsf T}$，$\|\beta_1\|=\sqrt2$，$\varepsilon_1=\dfrac1{\sqrt2}(1,1,0)^{\mathsf T}$。
- $(\alpha_2,\varepsilon_1)=\dfrac1{\sqrt2}$，$\beta_2=(1,0,1)^{\mathsf T}-\dfrac12(1,1,0)^{\mathsf T}=\left(\dfrac12,-\dfrac12,1\right)^{\mathsf T}$，$\|\beta_2\|=\dfrac{\sqrt6}{2}$，$\varepsilon_2=\dfrac1{\sqrt6}(1,-1,2)^{\mathsf T}$。
- $(\alpha_3,\varepsilon_1)=\dfrac1{\sqrt2}$，$(\alpha_3,\varepsilon_2)=\dfrac1{\sqrt6}$，
  $\beta_3=(0,1,1)^{\mathsf T}-\dfrac12(1,1,0)^{\mathsf T}-\dfrac16(1,-1,2)^{\mathsf T}=\dfrac23(-1,1,1)^{\mathsf T}$，
  $\varepsilon_3=\dfrac1{\sqrt3}(-1,1,1)^{\mathsf T}$。

检验：$\varepsilon_1^{\mathsf T}\varepsilon_3=\dfrac{-1+1+0}{\sqrt6}=0$，$\varepsilon_2^{\mathsf T}\varepsilon_3=\dfrac{-1-1+2}{\sqrt{18}}=0$，且三者范数为 1。同时 $\operatorname{span}\{\alpha_1,\ldots,\alpha_k\}=\operatorname{span}\{\varepsilon_1,\ldots,\varepsilon_k\}$，故为 $\mathbb R^3$ 的标准正交基。

**错因归类**：忘减投影或归一化用错分母，属算法错误；点积算错，属计算错误。

## 第 6 题　辨析：和、直和、正交和

**最小提示**

算交集、算维数和、算两生成向量的内积。

**解题思路**

用定理 1.4.8（交集为零 ⇔ 直和）与定理 1.6.8（正交 ⇒ 直和）逐项判断。

**完整解答**

设 $V_1=\operatorname{span}\{(1,0)^{\mathsf T}\}$。

- $V_2=\operatorname{span}\{(1,0)^{\mathsf T}\}$：$V_1\cap V_2=V_1\neq\{0\}$，分解不唯一（如 $v=v+0=0+v$），只是和，不是直和。
- $V_2=\operatorname{span}\{(1,1)^{\mathsf T}\}$：$V_1\cap V_2=\{0\}$，$\dim V_1+\dim V_2=2=\dim\mathbb R^2$，是直和；但 $(1,0)^{\mathsf T}$ 与 $(1,1)^{\mathsf T}$ 内积为 1，不正交，故不是正交和。
- $V_2=\operatorname{span}\{(0,1)^{\mathsf T}\}$：两生成向量正交，交集为零，是正交和；任意 $(x,y)^{\mathsf T}=(x,0)^{\mathsf T}+(0,y)^{\mathsf T}$ 是唯一的正交分解。

结论：正交和必为直和，直和未必是正交和。

## 第 7 题　证明：直和 ⇔ 交集为零

**最小提示**

正向用零向量的两种表示；反向把两种分解相减。

**解题思路**

分别证明两个方向，每一步注明使用的条件。

**完整解答**

**（⇒）** 设 $V_1+V_2$ 是直和。取 $\alpha\in V_1\cap V_2$，则 $0=\alpha+(-\alpha)$，其中 $\alpha\in V_1,\ -\alpha\in V_2$；同时 $0=0+0$。由零向量表示唯一，得 $\alpha=0$。故 $V_1\cap V_2=\{0\}$。

**（⇐）** 设 $V_1\cap V_2=\{0\}$。若 $\alpha_1+\alpha_2=\beta_1+\beta_2$，其中 $\alpha_i,\beta_i\in V_i$，移项得 $\alpha_1-\beta_1=-(\alpha_2-\beta_2)$。左端属于 $V_1$，右端属于 $V_2$，故该向量属于交集，只能为零。于是 $\alpha_1=\beta_1,\ \alpha_2=\beta_2$，分解唯一，$V_1+V_2$ 是直和。

这是教材定理 1.4.8 中 (1)(2)(3) 等价性的核心证明（印刷第 23 页 / PDF 第 30 页）。

**错因归类**：反向只写“两式相减”却不说明差向量属于交集，属逻辑链断裂。

## 第 8 题　综合：2008 年 A 卷第 2 题前 3 问（15 分）

**最小提示**

(1) 用 $E_{ij}$；(2) 用转置的线性性；(3) 在 $W$ 的基上做 Gram–Schmidt。

**解题思路**

按试卷评分点分三块书写，每块写清依据与结论；(3) 要保留投影系数和归一化步骤。

**完整解答**

**(1) 维数与基（5 分）**

任意 $A=(a_{ij})\in R^{2\times2}$ 可唯一写成 $A=\sum_{i,j=1}^2 a_{ij}E_{ij}$。四个 $E_{ij}$ 线性无关且张成 $R^{2\times2}$，故 $\dim R^{2\times2}=4$，一组基为 $E_{11},E_{12},E_{21},E_{22}$。

**(2) 子空间、基与维数（5 分）**

零矩阵对称；若 $A,B$ 对称，则 $(A+B)^{\mathsf T}=A+B$；若 $k\in\mathbb R$，则 $(kA)^{\mathsf T}=kA$。故 $W$ 是子空间。又 $A=\begin{bmatrix}a&b\\b&d\end{bmatrix}$ 含三个自由参数，展开为 $aA_1+bA_2+dA_3$，其中

$A_1=\begin{bmatrix}1&0\\0&0\end{bmatrix},\quad A_2=\begin{bmatrix}0&1\\1&0\end{bmatrix},\quad A_3=\begin{bmatrix}0&0\\0&1\end{bmatrix}$

线性无关且张成 $W$，故 $\dim W=3$。

**(3) 标准正交基（5 分）**

内积 $(A,B)=\operatorname{tr}(B^{\mathsf T}A)$。取 $B_1=A_1$，$\|B_1\|=1$。$(A_2,B_1)=0$，故 $C_2=A_2$，$\|C_2\|=\sqrt2$，$B_2=\dfrac1{\sqrt2}A_2$。$(A_3,B_1)=(A_3,B_2)=0$，故 $C_3=A_3$，$\|C_3\|=1$，$B_3=A_3$。所以 $W$ 的一组标准正交基为

$\begin{bmatrix}1&0\\0&0\end{bmatrix},\quad \dfrac1{\sqrt2}\begin{bmatrix}0&1\\1&0\end{bmatrix},\quad \begin{bmatrix}0&0\\0&1\end{bmatrix}$

**核对**：与汇编 PDF 第 56 页参考答案完全一致。第 (4) 问 $T(A)=A+A^{\mathsf T}$ 在基 $E_{11},E_{12},E_{21},E_{22}$ 下的矩阵为 $\begin{bmatrix}2&0&0&0\\0&1&1&0\\0&1&1&0\\0&0&0&2\end{bmatrix}$，$\ker T=\left\{\begin{bmatrix}0&k\\-k&0\end{bmatrix}\middle|k\in\mathbb R\right\}$，$R(T)=W$，属第 2 章内容，留待 Ch2 复习。

**来源**：试卷汇编 PDF 第 63 页（题面），第 55–56 页（答案）。

## 自评记录

按考点统计错题数量，并标注错因类型（概念 / 条件 / 算法 / 计算 / 表达）：

- 考点 1（认空间、子空间）：第 1、2、3 题
- 考点 2（基、维数、内积证明）：第 2、3、4 题
- 考点 3（坐标、标准正交化）：第 5 题及讲义第二节坐标例子
- 考点 4（和、直和、正交和）：第 6、7 题
- 综合：第 8 题
