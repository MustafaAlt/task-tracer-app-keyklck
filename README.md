<h1>Keycloak</h1>

<h2>Keycloak Ne İşe Yarar?</h2>
<p>
Keycloak, uygulamalarınıza <b>authentication</b> (kimlik doğrulama) ve <b>authorization</b> (erişim yetkilendirme) katmanı eklemenizi sağlayan bağımsız bir güvenlik sunucusudur. 
Kendi giriş, kayıt ve kullanıcı yönetimi sisteminizi yazmadan merkezi bir çözüm sunar.
</p>

<h3>1. Kimlik Doğrulama (Authentication)</h3>
<ul>
  <li><b>Tek Oturum Açma (SSO - Single Sign-On):</b> 
  Bir kullanıcı Keycloak üzerinden giriş yaptığında, Keycloak ile entegre tüm uygulamalara tekrar giriş yapmadan erişebilir. 
  Kullanıcı deneyimini iyileştirir ve şifre yorgunluğunu azaltır.</li>
</ul>

<h3>2. Erişim Yetkilendirme (Authorization)</h3>
<ul>
  <li><b>Rol Tabanlı Erişim Kontrolü (RBAC):</b> Kullanıcılara roller atanır (örn: <code>admin</code>, <code>editor</code>, <code>user</code>) ve uygulamalar bu rollere göre erişim izni verir.</li>
</ul>

<h3>3. Kullanıcı ve Yönetim</h3>
<ul>
  <li><b>Merkezi Kullanıcı Depolama:</b> Tüm kullanıcı bilgileri ve oturumlar Keycloak üzerinde tutulur.</li>
  <li><b>Self-Service Kullanıcı Yönetimi:</b> Kullanıcılar kendi şifrelerini sıfırlayabilir, profillerini güncelleyebilir, aktif oturumlarını görebilir.</li>
</ul>

<h3>Keycloak’un Mimari Rolü: Gatekeeper</h3>
<ol>
  <li>Kullanıcı uygulamaya erişmek ister.</li>
  <li>Uygulama kullanıcıyı Keycloak’a yönlendirir.</li>
  <li>Keycloak kimlik doğrulamasını yapar.</li>
  <li>Başarılı olursa bir <b>JWT (JSON Web Token)</b> üretir.</li>
  <li>Uygulama bu token’ı alır, doğrular ve kullanıcıya izin verir.</li>
</ol>

<hr/>

<h2>Backend Tarafı (Spring Boot Entegrasyonu)</h2>

<h3>1. application.properties / application.yml</h3>
<p>Spring Boot, Keycloak’un yayınladığı JWT’leri doğrulamak için buradaki ayarı kullanır:</p>

<pre><code>spring.security.oauth2.resourceserver.jwt.issuer-uri=http://localhost:8081/realms/task-tracer
</code></pre>

<p><b>issuer-uri:</b> Spring Boot, buradan Keycloak’un <b>JWKS (JSON Web Key Set)</b> anahtarlarını alır. Böylece gelen token’ın gerçekten Keycloak tarafından imzalanıp imzalanmadığını doğrular.</p>

<h3>2. SecurityConfig.java</h3>
<p>Bu sınıf, uygulamanın güvenlik kurallarını ve Keycloak tokenlarının nasıl işleneceğini tanımlar.</p>
<hr/>

<h2>Keycloak (OAuth 2.0 Resource Server) İstek Akışı</h2>

<h3>Aşama 1: Kullanıcı Keycloak’tan Token Alır (Frontend)</h3>
<ul>
  <li>Kullanıcı frontend (React/Vite) üzerinden Keycloak login sayfasına yönlendirilir.</li>
  <li>Giriş başarılı olursa Keycloak kullanıcıya bir <b>JWT</b> döner.</li>
  <li><img width="1120" height="901" alt="image" src="https://github.com/user-attachments/assets/d72ccfc3-e816-42ff-80ab-b4c9767932c8" /></li>
  <li>burada posmtan üzerinden örnek bir token alma gösterilmiştir. Keykloc kullanıcıya bir adet acces token ve refresh token döner. </li>

</ul>

<h3>Aşama 2: API İsteği Backend’e Ulaşır</h3>
<ul>
  <li> <p>Frontend, aldığı token’ı <code>Authorization: Bearer &lt;JWT&gt;</code> başlığıyla backend’e gönderir:</p></li>
  <li> <img width="1079" height="591" alt="{FBBC92B4-4E21-4B58-B2D4-567D70697053}" src="https://github.com/user-attachments/assets/fddcb462-f9c8-46fb-b1ac-7c3f36c9385a" />
    <li>Burada kullanıcı kendi task listesini çekmek için bir istekte bulunur mesela. </li>
</li>
</ul>
<pre><code>GET /api/tasks
Host: your-backend-api.com
Authorization: Bearer &lt;Keycloak JWT&gt;
</code></pre>

<h3>Aşama 3: Güvenlik Filtresi (Authentication)</h3>
<ul>
  <li>Spring Security, <code>SecurityFilterChain</code> üzerinden istek başlığını kontrol eder.</li>
  <li>Eğer <code>Bearer &lt;token&gt;</code> varsa, <code>oauth2ResourceServer().jwt()</code> ile işlenir.</li>
  <li><img width="997" height="439" alt="image" src="https://github.com/user-attachments/assets/7b074b35-995e-4d67-b9d0-939ef9396a7d" />
</li>
</ul>

<h3>Aşama 4: JWT Doğrulama</h3>
<ul>
  <li>Spring Security, <code>issuer-uri</code> adresinden JWKS anahtarlarını çeker.</li>
  <li>Token’ın imzası, geçerlilik süresi, hedefi kontrol edilir.</li>
  <li>Geçersizse <b>401 Unauthorized</b> döner.</li>
</ul>

<h3>Aşama 5: Rol Dönüşümü (Role Mapping)</h3>
<ul>
  <li><code>jwtAuthenticationConverter()</code> devreye girer.</li>
  <li>JWT içindeki <code>realm_access.roles</code> okunur.</li>
  <li>Keycloak rolleri → Spring Security formatına çevrilir (örn: <code>admin</code> → <code>ROLE_admin</code>).</li>
</ul>

<h3>Aşama 6: Güvenlik Bağlamı (SecurityContext)</h3>
<ul>
  <li>Doğrulama sonrası bir <code>Authentication</code> nesnesi oluşur.</li>
  <li>Uygulama içinde <code>SecurityContextHolder.getContext().getAuthentication()</code> ile kullanıcı bilgilerine erişilir.</li>
</ul>

<h3>Aşama 7: Yetkilendirme (Authorization)</h3>
<ul>
  <li>İlk olarak <code>SecurityConfig</code>’teki <code>authorizeHttpRequests</code> kuralları çalışır.</li>
  <li>Eğer metod üstünde <code>@PreAuthorize("hasRole('ROLE_admin')")</code> anotasyonu varsa, rol kontrol edilir.</li>
</ul>
<ul>
<li>eğer acces tokenın süresi biterse refresh token ile tekrar keykloacka istek atılır ve yeni bir refresh token alır...</li>
<li><img width="1119" height="887" alt="image" src="https://github.com/user-attachments/assets/6cd8e9f7-07e2-4073-a9b5-fb171dd78ffb" /></li>

  
</ul>

<hr/>

<h2>Özet</h2>
<ul>
  <li><b>Frontend</b> → kullanıcı giriş yapar, token alır.</li>
  <li><b>Backend</b> → token’ı doğrular, rolleri dönüştürür, güvenlik kurallarını uygular.</li>
  <li><b>Keycloak</b> → merkezi kimlik doğrulama ve yetkilendirme sağlar.</li>
</ul>

















