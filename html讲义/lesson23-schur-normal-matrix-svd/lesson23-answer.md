# 第 23 单元 · 第 4 章期末复习：答案底稿

> 与 `lesson23.html` 的 8 道折叠题一一对应。每题按「思路 → 关键步骤 → 易错提醒」三层给出。

---

## q01　四种矩阵分解各拆成什么、需要什么条件

**思路**：按「因子的结构」分类记忆，不要背公式串。

**关键步骤**

- **满秩分解** $A=BC$：$B$ 是 $m\times r$ 列满秩、$C$ 是 $r\times n$ 行满秩，$r=\operatorname{rank}(A)$；任意矩阵都存在，但不唯一（$B\to BD,\ C\to D^{-1}C$ 仍是分解）。做法：行化简到行阶梯形，取主元列作 $B$、非零行作 $C$。
- **三角分解** $A=LU$：$L$ 单位下三角、$U$ 上三角；$A$ 非奇异且全部顺序主子式 $\Delta_k\ne0$（$k=1,\dots,n-1$）时存在且唯一。用途是把 $Ax=b$ 拆成 $Ly=b,\ Ux=y$。若某 $\Delta_k=0$，先左乘排列矩阵 $P$ 做选主元。
- **QR 分解** $A=QR$：$Q$ 正交（酉）、$R$ 上三角；列满秩即可（长方阵也行），构造用 Gram–Schmidt 或 Householder。规定 $R$ 对角元全正时唯一。
- **奇异值分解** $A=V\Sigma U^{\mathsf H}$：$V,U$ 两侧酉阵，$\Sigma=\operatorname{diag}(\sigma_1,\dots,\sigma_r)$ 非负对角，$\sigma_i=\sqrt{\lambda_i(A^{\mathsf H}A)}$；任意矩阵都存在。

**易错提醒**：LU 要求顺序主子式非零，不是行列式非零；QR 的 $R$ 对角元符号约定会影响唯一性表述；SVD 对角元恒非负，来自 $A^{\mathsf H}A$ 半正定。

---

## q02　Schur 定理陈述与对角元

**思路**：先说「存在什么」，再说「对角元是什么」。

**关键步骤**

- 陈述：任一 $n$ 阶复矩阵 $A$ 都酉相似于上三角阵，即存在 $n$ 阶酉矩阵 $U$ 与上三角阵 $R$ 使 $U^{\mathsf H}AU=R$。
- $R$ 的对角元是 $A$ 的特征值，且可按指定次序排列（因为相似矩阵特征多项式相同，$R$ 上三角的对角元即其特征值即 $A$ 的特征值，归纳时可控制选取顺序）。

**易错提醒**：是酉相似（$U^{\mathsf H}AU$），不是相似（$P^{-1}AP$）；实矩阵若特征值含共轭复对，做不到实正交相似于实上三角，需拟上三角（定理 4.5.4）。

---

## q03　正规矩阵定义与四类成员

**思路**：定义是一条等式，四类成员各代进去验一行。

**关键步骤**

- 定义：$A^{\mathsf H}A=AA^{\mathsf H}$（$A\in\mathbb{C}^{n\times n}$）。
- 四类验证：
  - 对角阵 $D$：$D^{\mathsf H}D=DD^{\mathsf H}$（都是 $\operatorname{diag}(|d_i|^2)$）。
  - Hermite 阵 $A^{\mathsf H}=A$：$A^{\mathsf H}A=A^2=AA^{\mathsf H}$。
  - 反 Hermite 阵 $A^{\mathsf H}=-A$：$A^{\mathsf H}A=-A^2=AA^{\mathsf H}$。
  - 正交（酉）阵 $U$：$U^{\mathsf H}U=I=UU^{\mathsf H}$。

**易错提醒**：反向不成立——正规阵不一定是这四类之一（如 $U\operatorname{diag}(1+i,\,2-i)U^{\mathsf H}$ 正规但非 Hermite、非酉）；实对称阵是 Hermite 阵的特例；上三角阵只有对角阵才是正规的。

---

## q04　证明：正规 ⟺ 酉相似于对角阵（充分性关键步）

**思路**：必要性直接代；充分性借 Schur 定理把 $A$ 压成上三角，再用正规性逼出非对角元为零。

**关键步骤**

- 必要性：$A=U\Lambda U^{\mathsf H}\Rightarrow A^{\mathsf H}A=U\Lambda^{\mathsf H}\Lambda U^{\mathsf H}=U\Lambda\Lambda^{\mathsf H}U^{\mathsf H}=AA^{\mathsf H}$。
- 充分性：由 Schur 定理取酉阵 $U$ 使 $A=URU^{\mathsf H}$，$R$ 上三角。由 $A^{\mathsf H}A=AA^{\mathsf H}$ 得 $R^{\mathsf H}R=RR^{\mathsf H}$。
  - 比较 $(1,1)$ 元：左 $=|r_{11}|^2$，右 $=|r_{11}|^2+|r_{12}|^2+\cdots+|r_{1n}|^2$，故 $r_{12}=\cdots=r_{1n}=0$。
  - 再比较 $(2,2)$ 元得第 2 行非对角元为零，依此类推，全部非对角元为零，$R=\Lambda$ 对角。
  - 故 $A=U\Lambda U^{\mathsf H}$，酉相似于对角阵。

**易错提醒**：一定要先写 $R^{\mathsf H}R=RR^{\mathsf H}$ 这一步（相似保持正规性），不能对 $A$ 直接比较两个式子；$(i,i)$ 元的比较要用完整行/列范数平方和。

---

## q05　对角元何时为实、何时非负

**思路**：按条件从弱到强排成阶梯，逐级追加限制。

**关键步骤**

- 一般正规阵：$A=U\Lambda U^{\mathsf H}$，$\Lambda$ 对角元是特征值，可为任意复数。
- 加 Hermite（$A^{\mathsf H}=A$）：$\Lambda^{\mathsf H}=\Lambda\Rightarrow\overline{\lambda_i}=\lambda_i$，对角元全为实数（推论 4.5.1）；实对称阵更进一步可用实正交阵 $Q$ 使 $Q^{\mathsf T}AQ=\Lambda$（推论 4.5.2）。
- 加半正定：对角元 $\lambda_1\ge\cdots\ge\lambda_n\ge0$（正定则全正）。
- 任意矩阵（SVD）：$V^{\mathsf H}AU=\operatorname{diag}(\Sigma,0)$，$\Sigma$ 对角元 $\sigma_i=\sqrt{\lambda_i(A^{\mathsf H}A)}\ge0$，恒非负，与是否正规无关。

**易错提醒**：正规只保证对角化，不保证对角元为实；「对角元非负」必须说清是半正定 Hermite 的谱分解，还是 SVD 的奇异值，二者来源不同。

---

## q06　判断：反 Hermite 阵是否正规

**思路**：代入定义式验算。

**关键步骤**

- 设 $A^{\mathsf H}=-A$，则 $A^{\mathsf H}A=(-A)A=-A^2$，$AA^{\mathsf H}=A(-A)=-A^2$，两式相等。
- 故反 Hermite 阵是正规阵（其特征值为纯虚数或 0，仍满足正规定义、可酉相似对角化）。

**易错提醒**：别和「Hermite」混。反 Hermite 的 $-A^2$ 两边相等，同样正规；不要误以为特征值虚数就不正规。

---

## q07　正规且可逆 ⟹ $A^{-1}$ 正规

**思路**：对 $A^{\mathsf H}A=AA^{\mathsf H}$ 两边取逆，并用 $(A^{-1})^{\mathsf H}=(A^{\mathsf H})^{-1}$。

**关键步骤**

- $(A^{\mathsf H}A)^{-1}=(AA^{\mathsf H})^{-1}\Rightarrow A^{-1}(A^{\mathsf H})^{-1}=(A^{\mathsf H})^{-1}A^{-1}$。
- 即 $A^{-1}(A^{-1})^{\mathsf H}=(A^{-1})^{\mathsf H}A^{-1}$，故 $A^{-1}$ 正规。

**易错提醒**：取逆后因子顺序反转——$(AB)^{-1}=B^{-1}A^{-1}$，这一步最容易写反导致结论错。

---

## q08　综合：谱分解证 Rayleigh 商上下界（2009 A 卷第 5 题(2)）

**思路**：Hermite 阵谱分解 → 换元 $y=U^{\mathsf H}x$ → 加权平均夹逼。

**关键步骤**

- 由推论 4.5.1，$A=U\Lambda U^{\mathsf H}$，$\Lambda=\operatorname{diag}(\lambda_1,\dots,\lambda_n)$，$\lambda_i\in\mathbb{R}$。
- 令 $y=U^{\mathsf H}x$。因 $U$ 酉，$y^{\mathsf H}y=x^{\mathsf H}U U^{\mathsf H}x=x^{\mathsf H}x$。
- 分子 $x^{\mathsf H}Ax=(U^{\mathsf H}x)^{\mathsf H}\Lambda(U^{\mathsf H}x)=y^{\mathsf H}\Lambda y=\sum_i\lambda_i|y_i|^2$。
- 故 $R(x)=\dfrac{\sum_i\lambda_i|y_i|^2}{\sum_i|y_i|^2}$，是 $\{\lambda_i\}$ 以非负权 $|y_i|^2$ 的加权平均（$x\ne0\Rightarrow y\ne0$，分母为正）。
- 由 $\lambda_{\min}\le\lambda_i\le\lambda_{\max}$ 逐项夹逼得 $\lambda_{\min}\le R(x)\le\lambda_{\max}$。等号当 $x$ 取对应特征向量时成立。

**易错提醒**：必须先说明 Hermite 阵特征值为实数、$U$ 酉保证分母不变；加权平均权 $|y_i|^2\ge0$ 是关键，不能漏说明。
