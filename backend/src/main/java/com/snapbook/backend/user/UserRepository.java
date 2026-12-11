package com.snapbook.backend.user;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository // Tells Spring this is a Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Spring Data JPA automatically creates this method for us
    // just based on its name!
    Optional<User> findByEmail(String email);
}